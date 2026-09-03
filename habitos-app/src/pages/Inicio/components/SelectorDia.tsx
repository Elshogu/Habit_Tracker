import { useEffect } from "react";
import { BackHandler, Pressable, StyleSheet } from "react-native";
import { FadeIn, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { EstadoDia } from "@/models";
import { BotonTextoEtiqueta, Subtitulo, theme } from "@/styled-components";

import {
  CapaSelector,
  Fondo,
  Hoja,
  HojaFila,
  HojaTitulo,
  OpcionDia,
  OpcionDiaSimbolo,
  OpcionDiaTexto,
} from "../styled-components";

const ESPACIO_INFERIOR = 24;

const estilos = StyleSheet.create({
  zonaCierre: { flex: 1 },
});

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
 *
 * No usa <Modal>: en Android eso abre una ventana aparte a la que React Native
 * le impone el velo de contraste de la barra de navegacion, y la barra se veia
 * blanca al abrir la hoja. Ver el comentario de CapaSelector.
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
  const abierto = fecha !== undefined;

  // Lo que antes daba onRequestClose del Modal: con la hoja abierta el boton
  // fisico de atras la cierra en vez de salir de la pantalla.
  useEffect(() => {
    if (!abierto) {
      return;
    }

    const suscripcion = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        onCerrar();

        return true;
      }
    );

    return () => suscripcion.remove();
  }, [abierto, onCerrar]);

  if (!abierto) {
    return null;
  }

  return (
    <CapaSelector exiting={FadeOut.duration(160)}>
      <Pressable style={estilos.zonaCierre} onPress={onCerrar}>
        <Fondo entering={FadeIn.duration(160)} />
      </Pressable>

      <Hoja
        entering={FadeIn.duration(200)}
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
    </CapaSelector>
  );
};
