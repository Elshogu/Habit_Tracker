import { useMemo } from "react";
import Svg, { Circle, Path } from "react-native-svg";
import { useTheme } from "styled-components/native";

import { caminoEspiral, type OpcionesEspiral } from "@/utilities";

export interface CaracolIlustracionProps {
  readonly tamano?: number;
  readonly colorConcha?: string;
  readonly colorCuerpo?: string;
}

// La concha es la misma espiral de Arquimedes que usa el tracker, no un dibujo
// aparte: el simbolo y la funcion son la misma figura.
export const CaracolIlustracion = ({
  tamano = 180,
  colorConcha,
  colorCuerpo,
}: CaracolIlustracionProps) => {
  const { colors } = useTheme();
  const concha = colorConcha ?? colors.shell;
  const cuerpo = colorCuerpo ?? colors.accentDark;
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
        stroke={cuerpo}
        strokeWidth={7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M40 108c-4-16 2-30 12-38"
        stroke={cuerpo}
        strokeWidth={7}
        strokeLinecap="round"
      />
      <Path d="M52 70l-8-22M52 70l10-20" stroke={cuerpo} strokeWidth={5} strokeLinecap="round" />
      <Circle cx={44} cy={45} r={4} fill={cuerpo} />
      <Circle cx={62} cy={47} r={4} fill={cuerpo} />
      <Path
        d={camino}
        stroke={concha}
        strokeWidth={8}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
};
