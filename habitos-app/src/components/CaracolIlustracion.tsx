import { useMemo } from "react";
import Svg, { Circle, Path } from "react-native-svg";

import { theme } from "@/styled-components";
import { caminoEspiral, type OpcionesEspiral } from "@/utilities";

export interface CaracolIlustracionProps {
  readonly tamano?: number;
  readonly colorConcha?: string;
  readonly colorCuerpo?: string;
}

/**
 * El caracol de la marca: la concha es la misma espiral de Arquimedes que usa
 * el tracker, no un dibujo aparte, para que el simbolo y la funcion sean
 * literalmente la misma figura.
 */
export const CaracolIlustracion = ({
  tamano = 180,
  colorConcha = theme.colors.shell,
  colorCuerpo = theme.colors.accentDark,
}: CaracolIlustracionProps) => {
  const lado = 200;

  const espiral = useMemo<OpcionesEspiral>(
    () => ({
      cx: 118,
      cy: 82,
      radioInicial: 5,
      radioFinal: 62,
      vueltas: 2.9,
      anguloInicial: -Math.PI / 2,
    }),
    []
  );

  const camino = useMemo(() => caminoEspiral(espiral), [espiral]);

  return (
    <Svg width={tamano} height={tamano} viewBox={`0 0 ${lado} ${lado}`} fill="none">
      <Path
        d="M18 168h132c8 0 12-6 12-12 0-10-8-16-18-16H60c-14 0-20-8-20-18 0-14 12-24 26-24"
        stroke={colorCuerpo}
        strokeWidth={7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M40 108c-4-16 2-30 12-38"
        stroke={colorCuerpo}
        strokeWidth={7}
        strokeLinecap="round"
      />
      <Path d="M52 70l-8-22M52 70l10-20" stroke={colorCuerpo} strokeWidth={5} strokeLinecap="round" />
      <Circle cx={44} cy={45} r={4} fill={colorCuerpo} />
      <Circle cx={62} cy={47} r={4} fill={colorCuerpo} />
      <Path
        d={camino}
        stroke={colorConcha}
        strokeWidth={8}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
};
