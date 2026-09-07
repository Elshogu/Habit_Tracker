import { ActivityIndicator, Pressable } from "react-native";
import { useTheme } from "styled-components/native";

import { Cargando, EditorHabito } from "@/components";
import {
  BotonPrincipal,
  BotonPrincipalTexto,
  BotonSecundario,
  BotonSecundarioTexto,
  BotonTextoEtiqueta,
  Contenido,
  Pantalla,
  Subtitulo,
  TextoError,
  Titulo,
} from "@/styled-components";

import { useOnboarding } from "../hooks";
import {
  OnboardingAviso,
  OnboardingCabecera,
  OnboardingLista,
  OnboardingListaContenido,
  OnboardingPaso,
  OnboardingPie,
} from "../styled-components";

export const OnboardingView = () => {
  const { colors } = useTheme();
  const {
    catalogo,
    cargando,
    guardando,
    error,
    paso,
    obligatorios,
    opcionales,
    limiteOpcionales,
    obligatoriosListos,
    irAOpcionales,
    volverAObligatorios,
    cambiarObligatorio,
    cambiarOpcional,
    agregarOpcional,
    quitarOpcional,
    guardar,
  } = useOnboarding();

  if (cargando || !catalogo) {
    return (
      <Pantalla edges={["top", "bottom"]}>
        <Cargando alto={400} />
      </Pantalla>
    );
  }

  const enObligatorios = paso === "obligatorios";

  return (
    <Pantalla edges={["top", "bottom"]}>
      <Contenido>
        <OnboardingCabecera>
          <OnboardingPaso>
            {enObligatorios ? "Paso 1 de 2" : "Paso 2 de 2"}
          </OnboardingPaso>
          <Titulo>
            {enObligatorios ? "Tus dos innegociables" : "¿Algo mas?"}
          </Titulo>
          <Subtitulo>
            {enObligatorios
              ? "Estos dos te acompañan todo el mes. Al terminar el mes te pregunto otros dos."
              : `Hasta ${limiteOpcionales} habitos opcionales. Puedes agregarlos despues.`}
          </Subtitulo>
        </OnboardingCabecera>

        <OnboardingLista showsVerticalScrollIndicator={false}>
          <OnboardingListaContenido>
            {enObligatorios
              ? obligatorios.map((habito, indice) => (
                  <EditorHabito
                    key={`obligatorio-${indice}`}
                    valor={habito}
                    onChange={(valor) => cambiarObligatorio(indice, valor)}
                    iconos={catalogo.iconos}
                    colores={catalogo.colores}
                    etiqueta={`Obligatorio ${indice + 1}`}
                    indiceEntrada={indice}
                    mostrarAjustes
                  />
                ))
              : opcionales.map((habito, indice) => (
                  <EditorHabito
                    key={`opcional-${indice}`}
                    valor={habito}
                    onChange={(valor) => cambiarOpcional(indice, valor)}
                    iconos={catalogo.iconos}
                    colores={catalogo.colores}
                    etiqueta={`Opcional ${indice + 1}`}
                    indiceEntrada={indice}
                    mostrarAjustes
                    derecha={
                      <Pressable onPress={() => quitarOpcional(indice)}>
                        <BotonTextoEtiqueta tono="peligro">Quitar</BotonTextoEtiqueta>
                      </Pressable>
                    }
                  />
                ))}

            {!enObligatorios && opcionales.length < limiteOpcionales ? (
              <BotonSecundario onPress={agregarOpcional}>
                <BotonSecundarioTexto>Agregar habito opcional</BotonSecundarioTexto>
              </BotonSecundario>
            ) : null}

            {!enObligatorios && opcionales.length === 0 ? (
              <OnboardingAviso>
                Sin opcionales tambien funciona. Empezar con dos habitos y
                sostenerlos vale mas que empezar con siete.
              </OnboardingAviso>
            ) : null}
          </OnboardingListaContenido>
        </OnboardingLista>

        <OnboardingPie>
          {error ? <TextoError>{error}</TextoError> : null}

          {enObligatorios ? (
            <BotonPrincipal
              onPress={irAOpcionales}
              disabled={!obligatoriosListos}
              deshabilitado={!obligatoriosListos}
            >
              <BotonPrincipalTexto>
                {obligatoriosListos ? "Continuar" : "Ponles nombre a los dos"}
              </BotonPrincipalTexto>
            </BotonPrincipal>
          ) : (
            <>
              <BotonPrincipal
                onPress={() => void guardar()}
                disabled={guardando}
                deshabilitado={guardando}
              >
                {guardando ? (
                  <ActivityIndicator color={colors.surface} />
                ) : null}
                <BotonPrincipalTexto>Empezar</BotonPrincipalTexto>
              </BotonPrincipal>

              <Pressable onPress={volverAObligatorios}>
                <BotonTextoEtiqueta>Volver a los obligatorios</BotonTextoEtiqueta>
              </Pressable>
            </>
          )}
        </OnboardingPie>
      </Contenido>
    </Pantalla>
  );
};
