import { ActivityIndicator, Pressable } from "react-native";
import { useTheme } from "styled-components/native";

import { Cargando, EditorHabito } from "@/components";
import {
  BotonPrincipal,
  BotonPrincipalTexto,
  BotonTextoEtiqueta,
  Contenido,
  Pantalla,
  Subtitulo,
  TextoError,
  Titulo,
} from "@/styled-components";
import { nombreMes } from "@/utilities";

import { useCierreMes } from "../hooks";
import {
  CierreCabecera,
  CierreContenido,
  CierreLista,
  CierrePie,
} from "../styled-components";

import { TarjetaVencido } from "./TarjetaVencido";

export const CierreMesView = () => {
  const { colors } = useTheme();
  const {
    estado,
    catalogo,
    decisiones,
    nuevos,
    paso,
    cargando,
    guardando,
    error,
    decisionesCompletas,
    nuevosListos,
    decidir,
    cambiarNuevo,
    irAElegir,
    volverADecidir,
    resolver,
  } = useCierreMes();

  if (cargando || !estado || !catalogo) {
    return (
      <Pantalla edges={["top", "bottom"]}>
        <Cargando alto={420} />
      </Pantalla>
    );
  }

  const enDecidir = paso === "decidir";

  return (
    <Pantalla edges={["top", "bottom"]}>
      <Contenido>
        <CierreCabecera>
          <Titulo>
            {enDecidir
              ? `Termino ${nombreMes(estado.mesVencido)}`
              : `Dos para ${nombreMes(estado.mesNuevo)}`}
          </Titulo>
          <Subtitulo>
            {enDecidir
              ? "Decide que hacer con tus dos obligatorios. Su historial se queda contigo en los dos casos."
              : "Elige los dos habitos que te acompañan este mes."}
          </Subtitulo>
        </CierreCabecera>

        <CierreLista showsVerticalScrollIndicator={false}>
          <CierreContenido>
            {enDecidir
              ? estado.habitosVencidos.map((habito, indice) => (
                  <TarjetaVencido
                    key={habito.id}
                    habito={habito}
                    decision={decisiones[habito.id]}
                    indice={indice}
                    onDecidir={(accion) => decidir(habito.id, accion)}
                  />
                ))
              : nuevos.map((habito, indice) => (
                  <EditorHabito
                    key={`nuevo-${indice}`}
                    valor={habito}
                    onChange={(valor) => cambiarNuevo(indice, valor)}
                    iconos={catalogo.iconos}
                    colores={catalogo.colores}
                    etiqueta={`Obligatorio ${indice + 1}`}
                    indiceEntrada={indice}
                    mostrarAjustes
                  />
                ))}
          </CierreContenido>
        </CierreLista>

        <CierrePie>
          {error ? <TextoError>{error}</TextoError> : null}

          {enDecidir ? (
            <BotonPrincipal
              onPress={irAElegir}
              disabled={!decisionesCompletas}
              deshabilitado={!decisionesCompletas}
            >
              <BotonPrincipalTexto>
                {decisionesCompletas ? "Continuar" : "Decide por cada uno"}
              </BotonPrincipalTexto>
            </BotonPrincipal>
          ) : (
            <>
              <BotonPrincipal
                onPress={() => void resolver()}
                disabled={!nuevosListos || guardando}
                deshabilitado={!nuevosListos || guardando}
              >
                {guardando ? (
                  <ActivityIndicator color={colors.surface} />
                ) : null}
                <BotonPrincipalTexto>Empezar el mes</BotonPrincipalTexto>
              </BotonPrincipal>

              <Pressable onPress={volverADecidir}>
                <BotonTextoEtiqueta>Volver</BotonTextoEtiqueta>
              </Pressable>
            </>
          )}
        </CierrePie>
      </Contenido>
    </Pantalla>
  );
};
