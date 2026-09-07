import { useCallback, useEffect, useRef } from "react";
import { ScrollView, type NativeScrollEvent, type NativeSyntheticEvent } from "react-native";

import type { Meridiano } from "@/utilities";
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
  readonly ancho?: number;
}

const Columna = ({ valores, indice, onIndice, etiqueta, ancho }: ColumnaProps) => {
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
    <RuedaColumna style={{ height: ALTO_TOTAL, ...(ancho ? { width: ancho } : {}) }}>
      <RuedaBanda style={{ top: RELLENO, height: ALTO }} pointerEvents="none" />

      <ScrollView
        ref={referencia}
        showsVerticalScrollIndicator={false}
        snapToInterval={ALTO}
        decelerationRate="fast"
        // Las tres pantallas que usan el editor lo meten dentro de su propio
        // ScrollView vertical. Sin esto Android se queda el gesto en el padre:
        // la pagina se desplaza y la rueda no se mueve. En iOS ya va por
        // defecto.
        nestedScrollEnabled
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
  readonly meridianos: readonly Meridiano[];
  readonly hora: string;
  readonly minuto: string;
  readonly meridiano: Meridiano;
  readonly onCambio: (
    hora: string,
    minuto: string,
    meridiano: Meridiano
  ) => void;
}

// Tres ruedas, como las de un cronometro: hora, minuto y AM/PM.
export const RuedaHora = ({
  horas,
  minutos,
  meridianos,
  hora,
  minuto,
  meridiano,
  onCambio,
}: RuedaHoraProps) => {
  // Un valor que no este en la lista deja la rueda en el primero en vez de en
  // -1, que la dejaria en blanco.
  const indiceHora = Math.max(horas.indexOf(hora), 0);
  const indiceMinuto = Math.max(minutos.indexOf(minuto), 0);
  const indiceMeridiano = Math.max(meridianos.indexOf(meridiano), 0);

  return (
    <RuedaFila>
      <Columna
        valores={horas}
        indice={indiceHora}
        etiqueta="Hora"
        onIndice={(posicion) =>
          onCambio(horas[posicion] ?? hora, minuto, meridiano)
        }
      />

      <RuedaSeparador>:</RuedaSeparador>

      <Columna
        valores={minutos}
        indice={indiceMinuto}
        etiqueta="Minutos"
        onIndice={(posicion) =>
          onCambio(hora, minutos[posicion] ?? minuto, meridiano)
        }
      />

      <Columna
        valores={meridianos}
        indice={indiceMeridiano}
        etiqueta="Manana o tarde"
        onIndice={(posicion) =>
          onCambio(hora, minuto, meridianos[posicion] ?? meridiano)
        }
      />
    </RuedaFila>
  );
};
