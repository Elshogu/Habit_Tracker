import Animated, { FadeIn } from "react-native-reanimated";

import { fraseDelDia } from "../models";
import {
  AvanceMes,
  FraseTexto,
  LineaDivisoria,
  PieMotivacion as Pie,
} from "../styled-components";

export interface PieMotivacionProps {
  readonly racha: number;
  readonly diasCumplidos: number;
  readonly diasTranscurridos: number;
  /** Cambia la frase de un dia a otro, y de un habito a otro. */
  readonly semilla: string;
}

/**
 * Ocupa el hueco que quedaba debajo del carrusel con algo util: una frase
 * acorde a la racha y el avance del mes. Es texto quieto a proposito; una
 * animacion mas en esta pantalla competiria con la espiral.
 */
export const PieMotivacion = ({
  racha,
  diasCumplidos,
  diasTranscurridos,
  semilla,
}: PieMotivacionProps) => (
  <Pie>
    <LineaDivisoria />

    <Animated.View key={semilla} entering={FadeIn.duration(320)}>
      <FraseTexto>{fraseDelDia(racha, semilla)}</FraseTexto>
    </Animated.View>

    {diasTranscurridos > 0 ? (
      <AvanceMes>
        {diasCumplidos} de {diasTranscurridos} dias en verde este mes
      </AvanceMes>
    ) : null}
  </Pie>
);
