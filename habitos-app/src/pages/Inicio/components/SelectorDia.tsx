import { useEffect } from "react";
import { BackHandler, Pressable, StyleSheet } from "react-native";
import { FadeIn, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "styled-components/native";

import type { EstadoDia } from "@/models";
import { BotonTextoEtiqueta, Subtitulo } from "@/styled-components";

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
  /** Ese dia lo salvo el comodin del mes: se explica en vez de dejarlo en ambar. */
  readonly salvadoPorComodin: boolean;
  readonly titulo: string;
  readonly onMarcar: (cumplido: boolean) => void;
  readonly onLimpiar: () => void;
  readonly onCerrar: () => void;
}

// Verde o rojo; la tercera accion es deshacer, no un tercer estado. No usa
// <Modal>: en Android abre otra ventana y React Native le fuerza el velo de
// contraste de la barra. Ver el comentario de CapaSelector.
export const SelectorDia = ({
  fecha,
  estado,
  salvadoPorComodin,
  titulo,
  onMarcar,
  onLimpiar,
  onCerrar,
}: SelectorDiaProps) => {
  const { colors } = useTheme();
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

        {salvadoPorComodin ? (
          <Subtitulo>
            Tu comodin del mes salvo este dia: la racha siguio aunque no lo
            cumplieras. Marcalo y el comodin queda libre otra vez.
          </Subtitulo>
        ) : null}

        <HojaFila>
          <OpcionDia tono={colors.success} onPress={() => onMarcar(true)}>
            <OpcionDiaSimbolo>✓</OpcionDiaSimbolo>
            <OpcionDiaTexto>Lo cumpli</OpcionDiaTexto>
          </OpcionDia>

          <OpcionDia tono={colors.danger} onPress={() => onMarcar(false)}>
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
