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
  /** Si queda comodin este mes o cuando vuelve. */
  readonly comodin: string;
}

// Texto quieto a proposito: otra animacion competiria con la espiral. Quien
// sortea la frase es la vista, para que cambie al volver y no en cada render.
export const PieMotivacion = ({
  frase,
  diasCumplidos,
  diasTranscurridos,
  comodin,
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

    <AvanceMes>{comodin}</AvanceMes>
  </Pie>
);
