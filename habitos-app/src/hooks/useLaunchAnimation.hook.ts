import { useEffect, useState } from "react";
import {
  Easing,
  runOnJS,
  useSharedValue,
  withDelay,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";

interface LaunchAnimation {
  readonly isVisible: boolean;
  readonly progresoTrazo: SharedValue<number>;
  readonly opacidadMarca: SharedValue<number>;
  readonly opacidadOverlay: SharedValue<number>;
}

const TRAZO_DURACION = 1100;
const MARCA_RETARDO = 700;
const MARCA_DURACION = 450;
const SALIDA_RETARDO = 1500;
const SALIDA_DURACION = 420;

/**
 * Animacion de arranque: la espiral del caracol se dibuja sola, aparece el
 * nombre y el velo se disuelve sobre la pantalla que ya estaba montada debajo.
 *
 * Todo corre en el hilo de UI (worklets de Reanimated), asi que el arranque
 * sigue fluido aunque JavaScript este ocupado restaurando la sesion.
 */
export const useLaunchAnimation = (): LaunchAnimation => {
  const progresoTrazo = useSharedValue(0);
  const opacidadMarca = useSharedValue(0);
  const opacidadOverlay = useSharedValue(1);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    progresoTrazo.value = withTiming(1, {
      duration: TRAZO_DURACION,
      easing: Easing.inOut(Easing.cubic),
    });

    opacidadMarca.value = withDelay(
      MARCA_RETARDO,
      withTiming(1, { duration: MARCA_DURACION, easing: Easing.out(Easing.cubic) })
    );

    opacidadOverlay.value = withDelay(
      SALIDA_RETARDO,
      withTiming(
        0,
        { duration: SALIDA_DURACION, easing: Easing.in(Easing.cubic) },
        (terminada) => {
          if (terminada) {
            runOnJS(setIsVisible)(false);
          }
        }
      )
    );
  }, [progresoTrazo, opacidadMarca, opacidadOverlay]);

  return { isVisible, progresoTrazo, opacidadMarca, opacidadOverlay };
};
