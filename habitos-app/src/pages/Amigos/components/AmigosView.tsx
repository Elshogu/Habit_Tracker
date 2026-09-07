import { useState } from "react";
import { ActivityIndicator, Alert, ScrollView } from "react-native";
import * as Clipboard from "expo-clipboard";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTheme } from "styled-components/native";

import { AvisoFlotante, Cargando } from "@/components";
import type { RootStackParamList } from "@/navigation";
import {
  BotonTexto,
  BotonTextoEtiqueta,
  Contenido,
  Pantalla,
  Separador,
  Subtitulo,
  TextoError,
  Titulo,
} from "@/styled-components";

import { useAmigos } from "../hooks";
import {
  AmigosCabecera,
  AvisoVacio,
  BotonAgregar,
  BotonAgregarTexto,
  CampoCodigo,
  CampoFila,
  CodigoPie,
  CodigoTarjeta,
  CodigoTexto,
  SeccionTitulo,
  ToqueFila,
  ToqueRecibidoNombre,
  ToqueRecibidoSimbolo,
  ToqueRecibidoTexto,
} from "../styled-components";

import { AmigoFila } from "./AmigoFila";
import { SolicitudFila } from "./SolicitudFila";

export const AmigosView = () => {
  const { colors } = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    amigos,
    solicitudes,
    toques,
    codigo,
    cargando,
    enviando,
    error,
    aviso,
    mostrarAviso,
    limpiarAviso,
    agregar,
    responder,
    eliminar,
  } = useAmigos();

  const [entrada, setEntrada] = useState("");

  if (cargando) {
    return (
      <Pantalla edges={["top", "bottom"]}>
        <Cargando />
      </Pantalla>
    );
  }

  const copiarCodigo = async (): Promise<void> => {
    await Clipboard.setStringAsync(codigo);
    mostrarAviso("Codigo copiado");
  };

  const confirmarQuitar = (nombre: string, amistadId: string): void => {
    Alert.alert(
      `Quitar a ${nombre}`,
      "Dejaran de verse las rachas. Pueden volver a agregarse cuando quieran.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Quitar",
          style: "destructive",
          onPress: () => void eliminar(amistadId),
        },
      ]
    );
  };

  const enviar = async (): Promise<void> => {
    if (entrada.trim().length === 0) {
      return;
    }

    await agregar(entrada);
    setEntrada("");
  };

  return (
    <Pantalla edges={["top", "bottom"]}>
      <Contenido>
        <ScrollView showsVerticalScrollIndicator={false}>
          <AmigosCabecera>
            <BotonTexto onPress={() => navigation.goBack()}>
              <BotonTextoEtiqueta>Volver</BotonTextoEtiqueta>
            </BotonTexto>

            <Titulo>Amigos</Titulo>
            <Subtitulo>
              Comparte tu codigo con quien quieras. Nadie te encuentra sin el.
            </Subtitulo>
          </AmigosCabecera>

          <CodigoTarjeta onPress={() => void copiarCodigo()}>
            <CodigoTexto>{codigo}</CodigoTexto>
            <CodigoPie>Tocar para copiar</CodigoPie>
          </CodigoTarjeta>

          <Separador alto={20} />

          <CampoFila>
            <CampoCodigo
              value={entrada}
              onChangeText={setEntrada}
              placeholder="Codigo de un amigo"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="characters"
              autoCorrect={false}
              maxLength={20}
            />
            <BotonAgregar
              onPress={() => void enviar()}
              disabled={enviando || entrada.trim().length === 0}
              deshabilitado={enviando || entrada.trim().length === 0}
            >
              {enviando ? (
                <ActivityIndicator color={colors.surface} />
              ) : (
                <BotonAgregarTexto>Agregar</BotonAgregarTexto>
              )}
            </BotonAgregar>
          </CampoFila>

          {error ? (
            <>
              <Separador alto={10} />
              <TextoError>{error}</TextoError>
            </>
          ) : null}

          {solicitudes.length > 0 ? (
            <>
              <SeccionTitulo>Solicitudes</SeccionTitulo>
              {solicitudes.map((solicitud) => (
                <SolicitudFila
                  key={solicitud.solicitudId}
                  solicitud={solicitud}
                  alResponder={(aceptar) =>
                    void responder(solicitud.solicitudId, aceptar)
                  }
                />
              ))}
            </>
          ) : null}

          {toques.length > 0 ? (
            <>
              <SeccionTitulo>Te mandaron animo</SeccionTitulo>
              {toques.map((toque) => (
                <ToqueFila key={toque.toqueId}>
                  <ToqueRecibidoSimbolo>
                    {toque.tipo === "felicitacion" ? "🎉" : "💪"}
                  </ToqueRecibidoSimbolo>
                  <ToqueRecibidoTexto>
                    <ToqueRecibidoNombre>{toque.nombre}</ToqueRecibidoNombre>
                    {toque.tipo === "felicitacion"
                      ? " te felicito por tu racha"
                      : " te mando animo"}
                  </ToqueRecibidoTexto>
                </ToqueFila>
              ))}
            </>
          ) : null}

          <SeccionTitulo>Tus amigos</SeccionTitulo>

          {amigos.length === 0 ? (
            <AvisoVacio>
              Todavia no tienes amigos aqui. Pasale tu codigo a alguien que
              tambien lleve sus habitos.
            </AvisoVacio>
          ) : (
            amigos.map((amigo, indice) => (
              <AmigoFila
                key={amigo.amistadId}
                amigo={amigo}
                indice={indice}
                alTocar={() =>
                  navigation.navigate("Amigo", { amistadId: amigo.amistadId })
                }
                alMantenerPulsado={() => confirmarQuitar(amigo.nombre, amigo.amistadId)}
              />
            ))
          )}

          <Separador alto={40} />
        </ScrollView>
      </Contenido>

      <AvisoFlotante texto={aviso} alTerminar={limpiarAviso} />
    </Pantalla>
  );
};
