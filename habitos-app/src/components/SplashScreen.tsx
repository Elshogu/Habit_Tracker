import { useMemo } from "react";
import { useWindowDimensions } from "react-native";
import Animated, { useAnimatedProps, useAnimatedStyle } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";

import { useLaunchAnimation } from "@/hooks";
import {
  SplashLema,
  SplashMarca,
  SplashNombre,
  SplashOverlay,
  theme,
} from "@/styled-components";
import { caminoEspiral, longitudEspiral, type OpcionesEspiral } from "@/utilities";

const AnimatedPath = Animated.createAnimatedComponent(Path);

const LADO = 220;

const ESPIRAL: OpcionesEspiral = {
  cx: LADO / 2,
  cy: LADO / 2,
  radioInicial: 6,
  radioFinal: LADO / 2 - 14,
  vueltas: 3.2,
  anguloInicial: -Math.PI / 2,
};

/**
 * La concha del caracol se dibuja sola: un unico trazo con strokeDasharray del
 * largo real y el offset animado de ese largo a cero.
 *
 * El velo se queda montado encima de la aplicacion, que ya arranco debajo; asi
 * la primera pantalla no aparece de golpe cuando termina la animacion.
 */
export const SplashScreen = () => {
  const { isVisible, progresoTrazo, opacidadMarca, opacidadOverlay } =
    useLaunchAnimation();
  const { width } = useWindowDimensions();

  const camino = useMemo(() => caminoEspiral(ESPIRAL), []);
  const largo = useMemo(() => longitudEspiral(ESPIRAL), []);

  const propsTrazo = useAnimatedProps(() => ({
    strokeDashoffset: largo * (1 - progresoTrazo.value),
  }));

  const estiloOverlay = useAnimatedStyle(() => ({
    opacity: opacidadOverlay.value,
  }));

  const estiloMarca = useAnimatedStyle(() => ({
    opacity: opacidadMarca.value,
    transform: [{ translateY: (1 - opacidadMarca.value) * 12 }],
  }));

  if (!isVisible) {
    return null;
  }

  const lado = Math.min(LADO, width * 0.6);

  return (
    <SplashOverlay style={estiloOverlay} pointerEvents="none">
      <Svg width={lado} height={lado} viewBox={`0 0 ${LADO} ${LADO}`}>
        <AnimatedPath
          d={camino}
          stroke={theme.colors.shell}
          strokeWidth={7}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={largo}
          animatedProps={propsTrazo}
        />
      </Svg>

      <SplashMarca style={estiloMarca}>
        <SplashNombre>Caracol</SplashNombre>
        <SplashLema>despacio, todos los dias</SplashLema>
      </SplashMarca>
    </SplashOverlay>
  );
};
