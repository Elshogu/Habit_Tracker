import { Modal, Pressable } from "react-native";
import { FadeIn, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { EstadoDia } from "@/models";
import { BotonTextoEtiqueta, Subtitulo, theme } from "@/styled-components";

import {
  Fondo,
  Hoja,
  HojaFila,
  HojaTitulo,
  OpcionDia,
  OpcionDiaSimbolo,
  OpcionDiaTexto,
} from "../styled-components";

const ESPACIO_INFERIOR = 24;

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
}: SelectorDiaProps) => {
  // La app dibuja debajo de la barra del sistema (edge-to-edge). Sin este
  // relleno la hoja queda tapada por los botones de atras/inicio/pestanias de
  // Android, por la barra de gestos o por el indicador de inicio de iOS.
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={fecha !== undefined}
      transparent
      // Sin estas dos, Android recorta el modal antes de las barras del
      // sistema y el inset de abajo llegaria en cero.
      statusBarTranslucent
      navigationBarTranslucent
      animationType="none"
      onRequestClose={onCerrar}
    >
      <Pressable style={{ flex: 1 }} onPress={onCerrar}>
        <Fondo entering={FadeIn.duration(160)} exiting={FadeOut.duration(160)} />
      </Pressable>

      <Hoja
        entering={FadeIn.duration(200)}
        exiting={FadeOut.duration(160)}
        style={{ paddingBottom: insets.bottom + ESPACIO_INFERIOR }}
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
};
