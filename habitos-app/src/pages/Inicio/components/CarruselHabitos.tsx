import { memo, useCallback, useEffect } from "react";
import { Pressable } from "react-native";
import {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useTheme } from "styled-components/native";

import { IconoHabito, useColorDeHabito } from "@/components";
import type { Habito } from "@/models";

import {
  Carrusel,
  CarruselContenido,
  Chip,
  ChipPunto,
  ChipTexto,
} from "../styled-components";

const ChipHabitoBase = ({
  habito,
  indice,
  activo,
  onPress,
}: {
  habito: Habito;
  indice: number;
  activo: boolean;
  onPress: (indice: number) => void;
}) => {
  const { colors } = useTheme();
  const colorDeHabito = useColorDeHabito();
  const tono = colorDeHabito(habito.color);

  const pulsar = useCallback(() => onPress(indice), [onPress, indice]);

  // El muelle se lanza al cambiar de activo, no dentro del estilo: ahi se
  // relanzaba cada vez que el worklet se reevaluaba.
  const escala = useSharedValue(activo ? 1 : 0.96);

  useEffect(() => {
    escala.value = withSpring(activo ? 1 : 0.96, { damping: 15 });
  }, [activo, escala]);

  const estilo = useAnimatedStyle(() => ({
    transform: [{ scale: escala.value }],
  }));

  return (
    <Pressable onPress={pulsar}>
      <Chip activo={activo} tono={tono} style={estilo}>
        <IconoHabito
          nombre={habito.icono}
          color={activo ? tono : colors.textMuted}
          tamano={18}
        />
        <ChipTexto activo={activo}>{habito.nombre}</ChipTexto>
        {habito.tipo === "obligatorio" ? <ChipPunto tono={tono} /> : null}
      </Chip>
    </Pressable>
  );
};

const ChipHabito = memo(ChipHabitoBase);

export interface CarruselHabitosProps {
  readonly habitos: readonly Habito[];
  readonly indiceActivo: number;
  readonly onSeleccionar: (indice: number) => void;
}

export const CarruselHabitos = ({
  habitos,
  indiceActivo,
  onSeleccionar,
}: CarruselHabitosProps) => (
  <Carrusel horizontal showsHorizontalScrollIndicator={false}>
    <CarruselContenido>
      {habitos.map((habito, indice) => (
        <ChipHabito
          key={habito.id}
          habito={habito}
          indice={indice}
          activo={indice === indiceActivo}
          onPress={onSeleccionar}
        />
      ))}
    </CarruselContenido>
  </Carrusel>
);
