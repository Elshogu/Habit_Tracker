import { memo, useCallback, useEffect, useMemo } from "react";
import { Pressable, StyleSheet } from "react-native";
import Animated, {
  Easing,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import { useTheme } from "styled-components/native";

import type { EstadoDia } from "@/models";
import type { PuntoEspiral } from "@/utilities";

const ORDEN_ESTADOS: Record<EstadoDia, number> = {
  vacio: 0,
  cumplido: 1,
  fallado: 2,
  gracia: 3,
};


// Cuantos cuadritos entran a la vez. Mas alto, onda mas ancha y suave; mas
// bajo, mas parecido a una fila de fichas cayendo una por una.
const SOLAPE = 9;

export interface DiaCuadritoProps {
  readonly punto: PuntoEspiral;
  readonly dia: number;
  readonly estado: EstadoDia;
  readonly tamano: number;
  readonly esHoy: boolean;
  readonly esFuturo: boolean;
  /** El habito no toca ese dia: se ve apagado y no pide nada. */
  readonly noToca: boolean;
  readonly fecha: string;
  readonly indice: number;
  readonly total: number;
  // Una sola onda 0 -> 1 compartida por los 31. Cada cuadrito lee de ella su
  // propio tramo en el hilo de UI, asi que cambiar de habito no re-renderiza
  // ninguno: antes eran 31 efectos y 31 escrituras cruzando el puente.
  readonly avance: SharedValue<number>;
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
  noToca,
  fecha,
  indice,
  total,
  avance,
  onPress,
}: DiaCuadritoProps) => {
  const { colors, typography } = useTheme();
  const pulsar = useCallback(() => onPress(fecha), [onPress, fecha]);

  // El dia salvado va en ambar, ni verde ni rojo: no se cumplio, pero tampoco
  // rompio la racha. Que se lea como "te lo perdone", no como un logro.
  // Las dos listas se memorizan porque el worklet las captura: una tabla nueva
  // en cada render obligaria a rearmar el estilo animado treinta y una veces.
  const coloresFondo = useMemo(
    () => [colors.empty, colors.success, colors.danger, colors.accentSoft],
    [colors]
  );

  const coloresTexto = useMemo(
    () => [colors.textMuted, colors.surface, colors.surface, colors.accentDark],
    [colors]
  );

  const indiceEstado = ORDEN_ESTADOS[estado];

  // Se mezcla entre los DOS colores del cambio, sin recorrer la paleta. Antes
  // se animaba el indice sobre [vacio, verde, rojo, ambar]: pasar de ambar (3)
  // a verde (1) cruzaba el 2, que es el rojo, y el cuadrito daba un destello
  // rojo antes de quedarse verde.
  const fondoDesde = useSharedValue(coloresFondo[indiceEstado] ?? colors.empty);
  const fondoHasta = useSharedValue(coloresFondo[indiceEstado] ?? colors.empty);
  const textoDesde = useSharedValue(coloresTexto[indiceEstado] ?? colors.textMuted);
  const textoHasta = useSharedValue(coloresTexto[indiceEstado] ?? colors.textMuted);
  const mezcla = useSharedValue(1);
  // Solo para saber si el estado cambio de verdad y disparar el latido.
  const ultimoEstado = useSharedValue(indiceEstado);
  const latido = useSharedValue(1);
  const pulso = useSharedValue(0);

  useEffect(() => {
    // Un latido corto, sin rebote. Vive en su propio valor y no en el de la
    // entrada: cuando compartian uno, cambiar de habito disparaba los dos a la
    // vez y se pisaban.
    //
    // Solo una vez que la onda termino. Al cambiar de habito cambian muchos
    // estados de golpe y no tiene sentido lanzar 31 latidos que nadie pidio.
    if (ultimoEstado.value !== indiceEstado && avance.value >= 1) {
      latido.value = withSequence(
        withTiming(1.1, { duration: 120, easing: Easing.out(Easing.quad) }),
        withTiming(1, { duration: 200, easing: Easing.out(Easing.quad) })
      );
    }

    ultimoEstado.value = indiceEstado;

    fondoDesde.value = fondoHasta.value;
    fondoHasta.value = coloresFondo[indiceEstado] ?? colors.empty;
    textoDesde.value = textoHasta.value;
    textoHasta.value = coloresTexto[indiceEstado] ?? colors.textMuted;

    mezcla.value = 0;
    mezcla.value = withTiming(1, { duration: 220 });
  }, [
    indiceEstado,
    coloresFondo,
    coloresTexto,
    colors,
    fondoDesde,
    fondoHasta,
    textoDesde,
    textoHasta,
    mezcla,
    ultimoEstado,
    latido,
    avance,
  ]);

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

  const estiloCelda = useAnimatedStyle(() => {
    // Tramo de la onda que le toca a este indice, recortado a 0..1.
    const crudo = (avance.value * (total + SOLAPE) - indice) / SOLAPE;
    const tramo = Math.min(Math.max(crudo, 0), 1);
    // Suavizado: arranca y termina despacio, sin el corte de una rampa recta.
    const entrada = tramo * tramo * (3 - 2 * tramo);

    return {
      opacity: entrada,
      backgroundColor: interpolateColor(
        mezcla.value,
        [0, 1],
        [fondoDesde.value, fondoHasta.value]
      ),
      transform: [{ scale: entrada * latido.value }],
    };
  });

  const estiloTexto = useAnimatedStyle(() => ({
    color: interpolateColor(
      mezcla.value,
      [0, 1],
      [textoDesde.value, textoHasta.value]
    ),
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
        // Un dia que no toca se apaga, pero sigue pulsable: marcarlo de mas no
        // hace dano y a veces uno se adelanta.
        opacity: esFuturo ? 0.35 : noToca ? 0.4 : 1,
      }}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          {
            borderRadius: tamano * 0.34,
            borderWidth: 2,
            borderColor: colors.accentDark,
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
            // Discontinuo para que se lea como "no toca" y no como "vacio".
            borderStyle: noToca ? "dashed" : "solid",
            borderColor:
              esHoy || estado === "gracia"
                ? colors.accentDark
                : colors.border,
          },
          estiloCelda,
        ]}
      >
        <Animated.Text
          style={[
            {
              fontFamily: typography.display,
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
