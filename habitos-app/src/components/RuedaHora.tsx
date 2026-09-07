import { useCallback, useEffect, useRef } from "react";
import { ScrollView, type NativeScrollEvent, type NativeSyntheticEvent } from "react-native";

import {
  RuedaBanda,
  RuedaColumna,
  RuedaFila,
  RuedaSeparador,
  RuedaValor,
} from "@/styled-components";

// Alto de cada valor y cuantos se ven a la vez. Con tres, el elegido queda en
// medio y se adivinan el anterior y el siguiente, que es lo que hace que la
// rueda se lea como una rueda.
const ALTO = 38;
const VISIBLES = 3;
const ALTO_TOTAL = ALTO * VISIBLES;
const RELLENO = ALTO * ((VISIBLES - 1) / 2);

interface ColumnaProps {
  readonly valores: readonly string[];
  readonly indice: number;
  readonly onIndice: (indice: number) => void;
  readonly etiqueta: string;
}

const Columna = ({ valores, indice, onIndice, etiqueta }: ColumnaProps) => {
  const referencia = useRef<ScrollView>(null);
  // El ultimo indice notificado. Sin esto, cada arrastre avisaba aunque el
  // valor no hubiera cambiado y el editor se rehacia sin motivo.
  const ultimo = useRef(indice);

  // Coloca la rueda donde toca al abrir y cuando el valor cambia desde fuera,
  // sin animar: animar aqui se veria como si la rueda se moviera sola.
  useEffect(() => {
    ultimo.current = indice;
    referencia.current?.scrollTo({ y: indice * ALTO, animated: false });
  }, [indice]);

  const alSoltar = useCallback(
    (evento: NativeSyntheticEvent<NativeScrollEvent>) => {
      const crudo = Math.round(evento.nativeEvent.contentOffset.y / ALTO);
      const acotado = Math.min(Math.max(crudo, 0), valores.length - 1);

      if (acotado === ultimo.current) {
        return;
      }

      ultimo.current = acotado;
      onIndice(acotado);
    },
    [valores.length, onIndice]
  );

  return (
    <RuedaColumna style={{ height: ALTO_TOTAL }}>
      <RuedaBanda style={{ top: RELLENO, height: ALTO }} pointerEvents="none" />

      <ScrollView
        ref={referencia}
        showsVerticalScrollIndicator={false}
        snapToInterval={ALTO}
        decelerationRate="fast"
        // onMomentumScrollEnd no salta cuando se suelta sin inercia, asi que
        // hacen falta los dos o un arrastre lento no cambiaria nada.
        onMomentumScrollEnd={alSoltar}
        onScrollEndDrag={alSoltar}
        contentContainerStyle={{ paddingVertical: RELLENO }}
        accessibilityLabel={etiqueta}
      >
        {valores.map((valor, posicion) => (
          <RuedaValor
            key={valor}
            activa={posicion === indice}
            style={{ height: ALTO, lineHeight: ALTO }}
          >
            {valor}
          </RuedaValor>
        ))}
      </ScrollView>
    </RuedaColumna>
  );
};

export interface RuedaHoraProps {
  readonly horas: readonly string[];
  readonly minutos: readonly string[];
  readonly hora: string;
  readonly minuto: string;
  readonly onCambio: (hora: string, minuto: string) => void;
}

// Dos ruedas, hora y minuto, como las de un cronometro.
export const RuedaHora = ({
  horas,
  minutos,
  hora,
  minuto,
  onCambio,
}: RuedaHoraProps) => {
  // Un valor que no este en la lista deja la rueda en el primero en vez de en
  // -1, que la dejaria en blanco.
  const indiceHora = Math.max(horas.indexOf(hora), 0);
  const indiceMinuto = Math.max(minutos.indexOf(minuto), 0);

  return (
    <RuedaFila>
      <Columna
        valores={horas}
        indice={indiceHora}
        etiqueta="Hora"
        onIndice={(posicion) => onCambio(horas[posicion] ?? hora, minuto)}
      />

      <RuedaSeparador>:</RuedaSeparador>

      <Columna
        valores={minutos}
        indice={indiceMinuto}
        etiqueta="Minutos"
        onIndice={(posicion) => onCambio(hora, minutos[posicion] ?? minuto)}
      />
    </RuedaFila>
  );
};
