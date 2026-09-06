import { memo, useCallback, useEffect } from "react";
import { Pressable, StyleSheet } from "react-native";
import Animated, {
  Easing,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import type { EstadoDia } from "@/models";
import { theme } from "@/styled-components";
import type { PuntoEspiral } from "@/utilities";

const ORDEN_ESTADOS: Record<EstadoDia, number> = {
  vacio: 0,
  cumplido: 1,
  fallado: 2,
};

const COLORES_FONDO = [
  theme.colors.empty,
  theme.colors.success,
  theme.colors.danger,
];

const COLORES_TEXTO = [
  theme.colors.textMuted,
  theme.colors.surface,
  theme.colors.surface,
];

export interface DiaCuadritoProps {
  readonly punto: PuntoEspiral;
  readonly dia: number;
  readonly estado: EstadoDia;
  readonly tamano: number;
  readonly esHoy: boolean;
  readonly esFuturo: boolean;
  readonly fecha: string;
  // Cambia al cambiar de habito: relanza la entrada sin remontar nada.
  readonly generacion: string;
  readonly indice: number;
  readonly onPress: (fecha: string) => void;
}

// El cuadrito va rotado segun la tangente de la espiral: asi la figura se lee
// como una concha y no como cuadros sueltos en circulo.
const DiaCuadritoBase = ({
  punto,
  dia,
  estado,
  tamano,
  esHoy,
  esFuturo,
  fecha,
  generacion,
  indice,
  onPress,
}: DiaCuadritoProps) => {
  const pulsar = useCallback(() => onPress(fecha), [onPress, fecha]);

  const color = useSharedValue(ORDEN_ESTADOS[estado]);
  const escala = useSharedValue(0);
  const pulso = useSharedValue(0);

  // Entrada escalonada: la espiral se arma desde el centro hacia afuera. Se
  // repite al cambiar de habito, pero sin desmontar: solo vuelve a correr la
  // animacion sobre los mismos componentes.
  useEffect(() => {
    escala.value = 0;
    escala.value = withDelay(
      Math.min(indice * 10, 260),
      withTiming(1, { duration: 260, easing: Easing.out(Easing.cubic) })
    );
  }, [escala, indice, generacion]);

  useEffect(() => {
    const destino = ORDEN_ESTADOS[estado];

    // Un latido corto, sin rebote: la escala sube y vuelve con easing suave.
    // Un spring con overshoot se siente brusco en una accion que se repite
    // todos los dias. Solo ocurre cuando el estado cambia de verdad, no en el
    // primer render.
    if (color.value !== destino) {
      escala.value = withSequence(
        withTiming(1.1, { duration: 120, easing: Easing.out(Easing.quad) }),
        withTiming(1, { duration: 200, easing: Easing.out(Easing.quad) })
      );
    }

    color.value = withTiming(destino, { duration: 220 });
  }, [estado, color, escala]);

  useEffect(() => {
    if (!esHoy) {
      pulso.value = 0;

      return;
    }

    pulso.value = withRepeat(
      withTiming(1, { duration: 1300, easing: Easing.inOut(Easing.quad) }),
      -1,
      true
    );
  }, [esHoy, pulso]);

  const estiloCelda = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(color.value, [0, 1, 2], COLORES_FONDO),
    transform: [{ scale: escala.value }],
  }));

  const estiloTexto = useAnimatedStyle(() => ({
    color: interpolateColor(color.value, [0, 1, 2], COLORES_TEXTO),
  }));

  const estiloPulso = useAnimatedStyle(() => ({
    opacity: esHoy ? 0.15 + pulso.value * 0.5 : 0,
    transform: [{ scale: 1 + pulso.value * 0.18 }],
  }));

  return (
    <Pressable
      onPress={pulsar}
      disabled={esFuturo}
      accessibilityRole="button"
      accessibilityLabel={`Dia ${dia}`}
      style={{
        position: "absolute",
        left: punto.x - tamano / 2,
        top: punto.y - tamano / 2,
        width: tamano,
        height: tamano,
        transform: [{ rotate: `${punto.tangenteGrados}deg` }],
        opacity: esFuturo ? 0.35 : 1,
      }}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          {
            borderRadius: tamano * 0.34,
            borderWidth: 2,
            borderColor: theme.colors.accentDark,
          },
          estiloPulso,
        ]}
      />

      <Animated.View
        style={[
          {
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: tamano * 0.3,
            borderWidth: esHoy ? 1.5 : 1,
            borderColor: esHoy ? theme.colors.accentDark : theme.colors.border,
          },
          estiloCelda,
        ]}
      >
        <Animated.Text
          style={[
            {
              fontFamily: theme.typography.display,
              fontSize: tamano * 0.42,
              includeFontPadding: false,
            },
            estiloTexto,
          ]}
        >
          {dia}
        </Animated.Text>
      </Animated.View>
    </Pressable>
  );
};

// Son 31 en pantalla y el padre se vuelve a renderizar en cada marca. Sin
// memo, cambiar un cuadrito repintaba los 31.
export const DiaCuadrito = memo(DiaCuadritoBase);
