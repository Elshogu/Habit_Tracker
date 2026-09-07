import { FadeIn, FadeOut } from "react-native-reanimated";
import { useTheme } from "styled-components/native";

import type { SolicitudAmistad } from "@/models";

import {
  AmigoAvatar,
  AmigoDatos,
  AmigoDetalle,
  AmigoFoto,
  AmigoInicial,
  AmigoNombre,
  AmigoTarjeta,
  BotonSolicitud,
  BotonSolicitudTexto,
  SolicitudAcciones,
} from "../styled-components";

export const SolicitudFila = ({
  solicitud,
  alResponder,
}: {
  solicitud: SolicitudAmistad;
  alResponder: (aceptar: boolean) => void;
}) => {
  const { colors } = useTheme();

  return (
    <AmigoTarjeta entering={FadeIn.duration(280)} exiting={FadeOut.duration(200)}>
      <AmigoAvatar tono={colors.privado}>
        {solicitud.fotoUrl ? (
          <AmigoFoto source={{ uri: solicitud.fotoUrl }} />
        ) : (
          <AmigoInicial>
            {solicitud.nombre.trim().charAt(0).toUpperCase()}
          </AmigoInicial>
        )}
      </AmigoAvatar>

      <AmigoDatos>
        <AmigoNombre numberOfLines={1}>{solicitud.nombre}</AmigoNombre>
        <AmigoDetalle>Quiere ser tu amigo</AmigoDetalle>
      </AmigoDatos>

      <SolicitudAcciones>
        <BotonSolicitud tono="rechazar" onPress={() => alResponder(false)}>
          <BotonSolicitudTexto tono="rechazar">No</BotonSolicitudTexto>
        </BotonSolicitud>
        <BotonSolicitud tono="aceptar" onPress={() => alResponder(true)}>
          <BotonSolicitudTexto tono="aceptar">Aceptar</BotonSolicitudTexto>
        </BotonSolicitud>
      </SolicitudAcciones>
    </AmigoTarjeta>
  );
};
