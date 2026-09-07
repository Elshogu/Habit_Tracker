import { useCallback, useEffect, useRef } from "react";
import { type NativeScrollEvent, type NativeSyntheticEvent } from "react-native";
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from "react-native-reanimated";
import { useTheme } from "styled-components/native";

import type { Meridiano } from "@/utilities";
import { RuedaBanda, RuedaColumna, RuedaFila, RuedaSeparador } from "@/styled-components";

// Alto de cada valor y cuantos se ven a la vez. Con tres, el elegido queda en
// medio y se adivinan el anterior y el siguiente, que es lo que hace que la
// rueda se lea como una rueda.
const ALTO = 38;
const VISIBLES = 3;
const ALTO_TOTAL = ALTO * VISIBLES;
const RELLENO = ALTO * ((VISIBLES - 1) / 2);

interface ValorProps {
  readonly texto: string;
  readonly posicion: number;
  readonly desplazamiento: SharedValue<number>;
}

// El color y el tamano salen de la distancia al centro, no de cual quedo
// elegido: asi el numero se enciende MIENTRAS pasa por la caja, no al frenar.
//
// Va en su propio componente porque useAnimatedStyle es un hook y no puede
// llamarse dentro del map de la lista.
const Valor = ({ texto, posicion, desplazamiento }: ValorProps) => {
  const { colors, typography } = useTheme();

  const estilo = useAnimatedStyle(() => {
    // 0 = justo en el centro de la caja, 1 = un hueco por encima o por debajo.
    const distancia = Math.abs(desplazamiento.value / ALTO - posicion);
    const cerca = Math.min(distancia, 1);

    return {
      color: interpolateColor(cerca, [0, 1], [colors.accentDark, colors.textMuted]),
      fontSize: interpolate(cerca, [0, 1], [22, 17]),
      opacity: interpolate(cerca, [0, 1, 2], [1, 0.75, 0.4]),
    };
  });

  return (
    <Animated.Text
      style={[
        {
          height: ALTO,
          lineHeight: ALTO,
          textAlign: "center",
          fontFamily: typography.bodyMedium,
          includeFontPadding: false,
        },
        estilo,
      ]}
    >
      {texto}
    </Animated.Text>
  );
};

interface ColumnaProps {
  readonly valores: readonly string[];
  readonly indice: number;
  readonly onIndice: (indice: number) => void;
  readonly etiqueta: string;
}

const Columna = ({ valores, indice, onIndice, etiqueta }: ColumnaProps) => {
  const referencia = useRef<Animated.ScrollView>(null);
  // El ultimo indice notificado. Sin esto, cada arrastre avisaba aunque el
  // valor no hubiera cambiado y el editor se rehacia sin motivo.
  const ultimo = useRef(indice);

  // Se lee en el hilo de UI para pintar el resaltado sin pasar por React: son
  // sesenta minutos en pantalla y re-renderizarlos en cada fotograma se veria
  // a trompicones.
  const desplazamiento = useSharedValue(indice * ALTO);

  const alDesplazar = useAnimatedScrollHandler((evento) => {
    desplazamiento.value = evento.contentOffset.y;
  });

  // Coloca la rueda donde toca al abrir y cuando el valor cambia desde fuera,
  // sin animar: animar aqui se veria como si la rueda se moviera sola.
  useEffect(() => {
    ultimo.current = indice;
    desplazamiento.value = indice * ALTO;
    referencia.current?.scrollTo({ y: indice * ALTO, animated: false });
  }, [indice, desplazamiento]);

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

      <Animated.ScrollView
        ref={referencia}
        showsVerticalScrollIndicator={false}
        snapToInterval={ALTO}
        decelerationRate="fast"
        // Las tres pantallas que usan el editor lo meten dentro de su propio
        // ScrollView vertical. Sin esto Android se queda el gesto en el padre:
        // la pagina se desplaza y la rueda no se mueve. En iOS ya va por
        // defecto.
        nestedScrollEnabled
        onScroll={alDesplazar}
        scrollEventThrottle={16}
        // onMomentumScrollEnd no salta cuando se suelta sin inercia, asi que
        // hacen falta los dos o un arrastre lento no cambiaria nada.
        onMomentumScrollEnd={alSoltar}
        onScrollEndDrag={alSoltar}
        contentContainerStyle={{ paddingVertical: RELLENO }}
        accessibilityLabel={etiqueta}
      >
        {valores.map((valor, posicion) => (
          <Valor
            key={valor}
            texto={valor}
            posicion={posicion}
            desplazamiento={desplazamiento}
          />
        ))}
      </Animated.ScrollView>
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
