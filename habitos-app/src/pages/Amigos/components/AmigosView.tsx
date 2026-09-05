import { useState } from "react";
import { ActivityIndicator, Alert, ScrollView } from "react-native";
import { useNavigation } from "@react-navigation/native";

import { Cargando } from "@/components";
import {
  BotonTexto,
  BotonTextoEtiqueta,
  Contenido,
  Pantalla,
  Separador,
  Subtitulo,
  TextoError,
  Titulo,
  theme,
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
  TextoAviso,
} from "../styled-components";

import { AmigoFila } from "./AmigoFila";
import { SolicitudFila } from "./SolicitudFila";

export const AmigosView = () => {
  const navigation = useNavigation();
  const {
    amigos,
    solicitudes,
    codigo,
    cargando,
    enviando,
    error,
    aviso,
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

          <CodigoTarjeta>
            <CodigoTexto>{codigo}</CodigoTexto>
            <CodigoPie>Tu codigo</CodigoPie>
          </CodigoTarjeta>

          <Separador alto={20} />

          <CampoFila>
            <CampoCodigo
              value={entrada}
              onChangeText={setEntrada}
              placeholder="Codigo de un amigo"
              placeholderTextColor={theme.colors.textMuted}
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
                <ActivityIndicator color={theme.colors.surface} />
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

          {aviso ? (
            <>
              <Separador alto={10} />
              <TextoAviso>{aviso}</TextoAviso>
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
                alMantenerPulsado={() => confirmarQuitar(amigo.nombre, amigo.amistadId)}
              />
            ))
          )}

          <Separador alto={40} />
        </ScrollView>
      </Contenido>
    </Pantalla>
  );
};
