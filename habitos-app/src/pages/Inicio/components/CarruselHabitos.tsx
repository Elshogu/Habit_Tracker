import { Pressable } from "react-native";
import { useAnimatedStyle, withSpring } from "react-native-reanimated";

import { colorDeHabito, IconoHabito } from "@/components";
import type { Habito } from "@/models";
import { theme } from "@/styled-components";

import {
  Carrusel,
  CarruselContenido,
  Chip,
  ChipPunto,
  ChipTexto,
} from "../styled-components";

const ChipHabito = ({
  habito,
  activo,
  onPress,
}: {
  habito: Habito;
  activo: boolean;
  onPress: () => void;
}) => {
  const tono = colorDeHabito(habito.color);

  const estilo = useAnimatedStyle(() => ({
    transform: [{ scale: withSpring(activo ? 1 : 0.96, { damping: 15 }) }],
  }));

  return (
    <Pressable onPress={onPress}>
      <Chip activo={activo} tono={tono} style={estilo}>
        <IconoHabito
          nombre={habito.icono}
          color={activo ? tono : theme.colors.textMuted}
          tamano={18}
        />
        <ChipTexto activo={activo}>{habito.nombre}</ChipTexto>
        {habito.tipo === "obligatorio" ? <ChipPunto tono={tono} /> : null}
      </Chip>
    </Pressable>
  );
};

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
          activo={indice === indiceActivo}
          onPress={() => onSeleccionar(indice)}
        />
      ))}
    </CarruselContenido>
  </Carrusel>
);
