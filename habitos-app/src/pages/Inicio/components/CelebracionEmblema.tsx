import { useEffect, useState } from "react";
import { Pressable } from "react-native";
import { useTheme } from "styled-components/native";
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import { IconoHabito } from "@/components";
import { definicionDeEmblema } from "@/pages/Perfil/models";

import {
  CelebracionCapa,
  CelebracionDetalle,
  CelebracionEtiqueta,
  CelebracionHalo,
  CelebracionMedalla,
  CelebracionPie,
  CelebracionPunto,
  CelebracionPuntos,
  CelebracionTarjeta,
  CelebracionTitulo,
} from "../styled-components";

// Curva sin rebote: todo entra frenando, nada oscila. Es lo que separa el
// "celebrar" del "gritar".
const SUAVE = Easing.bezier(0.16, 1, 0.3, 1);

const MS_POR_EMBLEMA = 2600;

export const CelebracionEmblema = ({
  codigos,
  alCerrar,
}: {
  codigos: readonly string[];
  alCerrar: () => void;
}) => {
  const { colors } = useTheme();
  const [indice, setIndice] = useState(0);

  const escala = useSharedValue(0.88);
  const halo = useSharedValue(0);

  const codigo = codigos[indice];
  const definicion = codigo ? definicionDeEmblema(codigo) : undefined;

  useEffect(() => {
    if (codigos.length === 0) {
      return;
    }

    escala.value = withTiming(1, { duration: 620, easing: SUAVE });
    halo.value = withDelay(
      180,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 1800, easing: SUAVE }),
          withTiming(0, { duration: 0 })
        ),
        -1,
        false
      )
    );
  }, [codigos.length, escala, halo]);

  // Un emblema tras otro: encadenar es más tranquilo que apilar tarjetas.
  useEffect(() => {
    if (codigos.length === 0) {
      return;
    }

    const temporizador = setTimeout(() => {
      if (indice + 1 < codigos.length) {
        escala.value = 0.92;
        escala.value = withTiming(1, { duration: 520, easing: SUAVE });
        setIndice(indice + 1);
      } else {
        alCerrar();
      }
    }, MS_POR_EMBLEMA);

    return () => clearTimeout(temporizador);
  }, [indice, codigos.length, alCerrar, escala]);

  const estiloTarjeta = useAnimatedStyle(() => ({
    transform: [{ scale: escala.value }],
  }));

  const estiloHalo = useAnimatedStyle(() => ({
    opacity: (1 - halo.value) * 0.5,
    transform: [{ scale: 1 + halo.value * 0.9 }],
  }));

  if (!codigo) {
    return null;
  }

  return (
    <CelebracionCapa
      entering={FadeIn.duration(320)}
      exiting={FadeOut.duration(280)}
    >
      <Pressable onPress={alCerrar}>
        <CelebracionTarjeta style={estiloTarjeta}>
          <Animated.View>
            <CelebracionHalo style={estiloHalo} />
            <CelebracionMedalla>
              <IconoHabito
                nombre={definicion?.icono ?? "planta"}
                color={colors.accentDark}
                tamano={40}
              />
            </CelebracionMedalla>
          </Animated.View>

          <CelebracionEtiqueta entering={FadeIn.delay(220).duration(420)}>
            Emblema nuevo
          </CelebracionEtiqueta>

          <CelebracionTitulo entering={FadeIn.delay(320).duration(460)}>
            {definicion?.titulo ?? "Emblema"}
          </CelebracionTitulo>

          <CelebracionDetalle entering={FadeIn.delay(420).duration(460)}>
            {definicion?.descripcion ?? "Sigue asi manana."}
          </CelebracionDetalle>

          {codigos.length > 1 ? (
            <CelebracionPuntos>
              {codigos.map((cada, posicion) => (
                <CelebracionPunto key={cada} activo={posicion === indice} />
              ))}
            </CelebracionPuntos>
          ) : null}

          <CelebracionPie entering={FadeIn.delay(760).duration(420)}>
            Toca para continuar
          </CelebracionPie>
        </CelebracionTarjeta>
      </Pressable>
    </CelebracionCapa>
  );
};
