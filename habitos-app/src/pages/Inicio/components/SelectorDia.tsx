import { Modal, Pressable } from "react-native";
import { FadeIn, FadeOut, SlideInDown, SlideOutDown } from "react-native-reanimated";

import type { EstadoDia } from "@/models";
import {
  BotonTextoEtiqueta,
  Subtitulo,
  theme,
} from "@/styled-components";

import {
  Fondo,
  Hoja,
  HojaFila,
  HojaTitulo,
  OpcionDia,
  OpcionDiaSimbolo,
  OpcionDiaTexto,
} from "../styled-components";

export interface SelectorDiaProps {
  readonly fecha: string | undefined;
  readonly estado: EstadoDia;
  readonly titulo: string;
  readonly onMarcar: (cumplido: boolean) => void;
  readonly onLimpiar: () => void;
  readonly onCerrar: () => void;
}

/**
 * Solo dos opciones, como pide el producto: verde o rojo. La tercera accion no
 * es un tercer estado, es deshacer.
 */
export const SelectorDia = ({
  fecha,
  estado,
  titulo,
  onMarcar,
  onLimpiar,
  onCerrar,
}: SelectorDiaProps) => (
  <Modal
    visible={fecha !== undefined}
    transparent
    animationType="none"
    onRequestClose={onCerrar}
  >
    <Pressable style={{ flex: 1 }} onPress={onCerrar}>
      <Fondo entering={FadeIn.duration(160)} exiting={FadeOut.duration(160)} />
    </Pressable>

    <Hoja
      entering={SlideInDown.springify().damping(18)}
      exiting={SlideOutDown.duration(180)}
    >
      <HojaTitulo>{titulo}</HojaTitulo>
      <Subtitulo>{fecha}</Subtitulo>

      <HojaFila>
        <OpcionDia tono={theme.colors.success} onPress={() => onMarcar(true)}>
          <OpcionDiaSimbolo>✓</OpcionDiaSimbolo>
          <OpcionDiaTexto>Lo cumpli</OpcionDiaTexto>
        </OpcionDia>

        <OpcionDia tono={theme.colors.danger} onPress={() => onMarcar(false)}>
          <OpcionDiaSimbolo>✕</OpcionDiaSimbolo>
          <OpcionDiaTexto>No lo hice</OpcionDiaTexto>
        </OpcionDia>
      </HojaFila>

      {estado !== "vacio" ? (
        <Pressable onPress={onLimpiar}>
          <BotonTextoEtiqueta tono="peligro">Quitar la marca</BotonTextoEtiqueta>
        </Pressable>
      ) : null}
    </Hoja>
  </Modal>
);
