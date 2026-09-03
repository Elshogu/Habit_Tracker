import { useMemo } from "react";
import { View } from "react-native";
import Svg, { Path } from "react-native-svg";

import type { EstadoDia } from "@/models";
import { theme } from "@/styled-components";
import {
  armarFecha,
  caminoEspiral,
  diasDelMes,
  esFutura,
  esHoy,
  puntosEspiral,
  type OpcionesEspiral,
} from "@/utilities";

import {
  EspiralCentro,
  EspiralCentroEtiqueta,
  EspiralCentroNumero,
} from "../styled-components";

import { DiaCuadrito } from "./DiaCuadrito";

export interface EspiralMesProps {
  readonly mes: string;
  readonly lado: number;
  readonly estados: ReadonlyMap<string, EstadoDia>;
  readonly rachaActual: number;
  readonly onSeleccionarDia: (fecha: string) => void;
}

/**
 * El caracol.
 *
 * Los dias del mes se reparten sobre una espiral de Arquimedes que arranca en
 * el centro (dia 1) y sale hacia afuera. La geometria se calcula una vez por
 * mes y la vista solo lee coordenadas ya resueltas.
 */
export const EspiralMes = ({
  mes,
  lado,
  estados,
  rachaActual,
  onSeleccionarDia,
}: EspiralMesProps) => {
  const total = useMemo(() => diasDelMes(mes), [mes]);

  const opciones = useMemo<OpcionesEspiral>(
    () => ({
      cx: lado / 2,
      cy: lado / 2,
      // El centro queda libre para la racha: es el dato que el usuario busca
      // al abrir la app.
      radioInicial: lado * 0.19,
      radioFinal: lado / 2 - lado * 0.075,
      vueltas: 2.6,
      anguloInicial: -Math.PI / 2,
    }),
    [lado]
  );

  const puntos = useMemo(
    () => puntosEspiral(total, opciones),
    [total, opciones]
  );

  const camino = useMemo(() => caminoEspiral(opciones), [opciones]);

  return (
    <View style={{ width: lado, height: lado }}>
      <Svg width={lado} height={lado} style={{ position: "absolute" }}>
        <Path
          d={camino}
          stroke={theme.colors.border}
          strokeWidth={2}
          strokeLinecap="round"
          fill="none"
        />
      </Svg>

      <EspiralCentro
        style={{
          left: lado / 2 - lado * 0.15,
          top: lado / 2 - lado * 0.15,
          width: lado * 0.3,
          height: lado * 0.3,
          borderRadius: lado * 0.15,
        }}
      >
        <EspiralCentroNumero>{rachaActual}</EspiralCentroNumero>
        <EspiralCentroEtiqueta>
          {rachaActual === 1 ? "dia" : "dias"}
        </EspiralCentroEtiqueta>
      </EspiralCentro>

      {puntos.map((punto, indice) => {
        const dia = indice + 1;
        const fecha = armarFecha(mes, dia);
        // El cuadrito crece con el radio: los ultimos dias del mes quedan mas
        // afuera, donde hay mas espacio para el dedo.
        const tamano = lado * 0.072 + (punto.radio / opciones.radioFinal) * lado * 0.03;

        return (
          <DiaCuadrito
            key={fecha}
            punto={punto}
            dia={dia}
            estado={estados.get(fecha) ?? "vacio"}
            tamano={tamano}
            esHoy={esHoy(fecha)}
            esFuturo={esFutura(fecha)}
            indice={indice}
            onPress={() => onSeleccionarDia(fecha)}
          />
        );
      })}
    </View>
  );
};
