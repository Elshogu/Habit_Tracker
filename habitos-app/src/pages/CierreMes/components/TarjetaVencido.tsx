import { useEffect } from "react";
import {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { IconoHabito, useColorDeHabito } from "@/components";
import type { AccionHabitoVencido, HabitoVencidoDTO } from "@/services";

import {
  BarraProgreso,
  BarraProgresoRelleno,
  OpcionDecision,
  OpcionDecisionTexto,
  OpcionesDecision,
  VencidoEncabezado,
  VencidoNombre,
  VencidoResultado,
  VencidoTarjeta,
} from "../styled-components";

export interface TarjetaVencidoProps {
  readonly habito: HabitoVencidoDTO;
  readonly decision: AccionHabitoVencido | undefined;
  readonly indice: number;
  readonly onDecidir: (accion: AccionHabitoVencido) => void;
}

// Muestra como le fue en el mes que termino antes de pedir la decision:
// conservar o archivar se decide con el dato enfrente.
export const TarjetaVencido = ({
  habito,
  decision,
  indice,
  onDecidir,
}: TarjetaVencidoProps) => {
  const progreso = useSharedValue(0);
  const colorDeHabito = useColorDeHabito();
  const tono = colorDeHabito(habito.color);

  const porcentaje =
    habito.diasDelMes === 0
      ? 0
      : Math.round((habito.diasCumplidos / habito.diasDelMes) * 100);

  useEffect(() => {
    progreso.value = withTiming(porcentaje / 100, { duration: 700 });
  }, [porcentaje, progreso]);

  const estiloBarra = useAnimatedStyle(() => ({
    width: `${progreso.value * 100}%`,
  }));

  return (
    <VencidoTarjeta entering={FadeInDown.delay(indice * 90).duration(260)}>
      <VencidoEncabezado>
        <IconoHabito nombre={habito.icono} color={tono} tamano={24} />
        <VencidoNombre>{habito.nombre}</VencidoNombre>
        <VencidoResultado>
          {habito.diasCumplidos}/{habito.diasDelMes}
        </VencidoResultado>
      </VencidoEncabezado>

      <BarraProgreso>
        <BarraProgresoRelleno tono={tono} style={estiloBarra} />
      </BarraProgreso>

      <OpcionesDecision>
        <OpcionDecision
          activa={decision === "conservar"}
          onPress={() => onDecidir("conservar")}
        >
          <OpcionDecisionTexto activa={decision === "conservar"}>
            Conservar como opcional
          </OpcionDecisionTexto>
        </OpcionDecision>

        <OpcionDecision
          activa={decision === "archivar"}
          onPress={() => onDecidir("archivar")}
        >
          <OpcionDecisionTexto activa={decision === "archivar"}>
            Archivar
          </OpcionDecisionTexto>
        </OpcionDecision>
      </OpcionesDecision>
    </VencidoTarjeta>
  );
};
