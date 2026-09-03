import Animated, { FadeIn } from "react-native-reanimated";

import type { Frase } from "../models";
import {
  AvanceMes,
  FraseAutor,
  FraseTexto,
  LineaDivisoria,
  PieMotivacion as Pie,
} from "../styled-components";

export interface PieMotivacionProps {
  readonly frase: Frase;
  readonly diasCumplidos: number;
  readonly diasTranscurridos: number;
}

/**
 * Ocupa el hueco que quedaba debajo del carrusel con algo util: una frase
 * celebre o un versiculo, con su referencia. Es texto quieto a proposito; una
 * animacion mas en esta pantalla competiria con la espiral.
 *
 * Quien sortea la frase es la vista, no este componente: asi la frase cambia al
 * volver a la pantalla y no en cada render del pie.
 */
export const PieMotivacion = ({
  frase,
  diasCumplidos,
  diasTranscurridos,
}: PieMotivacionProps) => (
  <Pie>
    <LineaDivisoria />

    <Animated.View key={frase.texto} entering={FadeIn.duration(320)}>
      <FraseTexto>{frase.texto}</FraseTexto>
      <FraseAutor>{frase.autor}</FraseAutor>
    </Animated.View>

    {diasTranscurridos > 0 ? (
      <AvanceMes>
        {diasCumplidos} de {diasTranscurridos} dias en verde este mes
      </AvanceMes>
    ) : null}
  </Pie>
);
