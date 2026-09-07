import { memo, useEffect, useMemo } from "react";
import { View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { useTheme } from "styled-components/native";
import {
  Easing,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import type { EstadoDia, Frecuencia } from "@/models";
import {
  armarFecha,
  caminoEspiral,
  diaDeLaSemana,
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
  /** Dias que el comodin del mes salvo. Pisan lo que haya en `estados`. */
  readonly diasGracia: ReadonlySet<string>;
  readonly rachaActual: number;
  readonly generacion: string;
  readonly frecuencia: Frecuencia;
  readonly onSeleccionarDia: (fecha: string) => void;
}

// Los dias se reparten sobre una espiral de Arquimedes desde el centro. La
// geometria se calcula una vez por mes; la vista solo lee coordenadas.
const EspiralMesBase = ({
  mes,
  lado,
  estados,
  diasGracia,
  rachaActual,
  generacion,
  frecuencia,
  onSeleccionarDia,
}: EspiralMesProps) => {
  const { colors } = useTheme();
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

  // Una sola onda para los 31. Al cambiar de habito se reinicia aqui y los
  // cuadritos la leen desde el hilo de UI: ni un re-render de React.
  const avance = useSharedValue(0);

  useEffect(() => {
    avance.value = 0;
    avance.value = withTiming(1, {
      duration: 620,
      easing: Easing.out(Easing.cubic),
    });
  }, [avance, generacion, total]);

  // fecha, tamano y las banderas del dia no dependen del habito ni de las
  // marcas: se calculan una vez por mes en vez de 31 veces por render.
  const celdas = useMemo(
    () =>
      puntos.map((punto, indice) => {
        const dia = indice + 1;
        const fecha = armarFecha(mes, dia);

        return {
          punto,
          dia,
          fecha,
          // El cuadrito crece con el radio: los ultimos dias quedan mas
          // afuera, donde hay mas espacio para el dedo.
          tamano:
            lado * 0.072 + (punto.radio / opciones.radioFinal) * lado * 0.03,
          esHoy: esHoy(fecha),
          esFuturo: esFutura(fecha),
          // En diasSemana los dias que no tocan se apagan: se ven, pero
          // no piden nada.
          noToca:
            frecuencia.modo === "diasSemana" &&
            !frecuencia.diasSemana.includes(diaDeLaSemana(fecha)),
        };
      }),
    [puntos, mes, lado, opciones.radioFinal, frecuencia]
  );

  return (
    <View style={{ width: lado, height: lado }}>
      <Svg width={lado} height={lado} style={{ position: "absolute" }}>
        <Path
          d={camino}
          stroke={colors.border}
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
          {rachaActual === 1 ? "dia de racha" : "dias de racha"}
        </EspiralCentroEtiqueta>
      </EspiralCentro>

      {celdas.map((celda) => (
        <DiaCuadrito
          key={celda.fecha}
          punto={celda.punto}
          dia={celda.dia}
          fecha={celda.fecha}
          indice={celda.dia - 1}
          total={total}
          avance={avance}
          estado={
            diasGracia.has(celda.fecha)
              ? "gracia"
              : estados.get(celda.fecha) ?? "vacio"
          }
          tamano={celda.tamano}
          esHoy={celda.esHoy}
          esFuturo={celda.esFuturo}
          noToca={celda.noToca}
          onPress={onSeleccionarDia}
        />
      ))}
    </View>
  );
};

// Sin memo se rehacia con cada render de la pantalla: abrir la hoja de
// marcado o cambiar la frase del pie reconstruia los 31 elementos aunque
// ninguno hubiera cambiado.
export const EspiralMes = memo(EspiralMesBase);
