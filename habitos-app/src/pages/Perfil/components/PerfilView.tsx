import { ActivityIndicator, Alert, Pressable } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTheme } from "styled-components/native";

import {
  AvisoFlotante,
  Cargando,
  EditorHabito,
  IconoHabito,
  useColorDeHabito,
} from "@/components";
import { useSolicitudesPendientes, useTema } from "@/hooks";
import type { RootStackParamList } from "@/navigation";
import type { PreferenciaTema } from "@/services";
import {
  BotonPrincipal,
  BotonPrincipalTexto,
  BotonSecundario,
  BotonSecundarioTexto,
  BotonTexto,
  BotonTextoEtiqueta,
  CampoTexto,
  Contenido,
  Etiqueta,
  ModoCelda,
  ModoFila,
  ModoTexto,
  Pantalla,
  Separador,
  Subtitulo,
  TextoError,
  Titulo,
} from "@/styled-components";

import { useGestionHabitos, usePerfil } from "../hooks";
import {
  FotoBoton,
  FotoImagen,
  FotoInicial,
  FotoPie,
  HabitoFila,
  HabitoInsignia,
  HabitoNombre,
  PerfilBloque,
  PerfilCabecera,
  PerfilScroll,
  AvisoGlobo,
  AvisoGloboTexto,
  BotonConAviso,
  PieAccionPeligro,
  PieAcciones,
  SeccionTitulo,
} from "../styled-components";

import { VitrinaEmblemas } from "./VitrinaEmblemas";

const AVISOS: readonly { valor: boolean; texto: string }[] = [
  { valor: true, texto: "Activados" },
  { valor: false, texto: "Apagados" },
];

const APARIENCIAS: readonly { valor: PreferenciaTema; texto: string }[] = [
  { valor: "sistema", texto: "Sistema" },
  { valor: "claro", texto: "Claro" },
  { valor: "oscuro", texto: "Oscuro" },
];

export const PerfilView = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { colors } = useTheme();
  const colorDeHabito = useColorDeHabito();
  const { preferencia, cambiarPreferencia } = useTema();

  const {
    perfil,
    nombre,
    fotoUrl,
    cargando,
    guardando,
    error,
    aviso,
    eliminar,
    limpiarAviso,
    setNombre,
    elegirFoto,
    guardar,
    exportar,
    salir,
  } = usePerfil();

  const gestion = useGestionHabitos();
  // Solicitudes sin responder mas toques sin ver. Se relee al volver a la
  // pantalla, asi que baja solo al pasar por Amigos.
  const avisosDeAmigos = useSolicitudesPendientes();

  if (cargando || !perfil) {
    return (
      <Pantalla edges={["top", "bottom"]}>
        <Cargando alto={420} />
      </Pantalla>
    );
  }

  // Dos pasos a proposito: el primero dice que se pierde, el segundo obliga a
  // confirmarlo. Es definitivo y no hay papelera.
  const confirmarEliminarCuenta = (): void => {
    Alert.alert(
      "Eliminar tu cuenta",
      "Se borran para siempre tus habitos, todas tus marcas, tus emblemas y " +
        "tus amistades. No se puede deshacer.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Continuar",
          style: "destructive",
          onPress: () =>
            Alert.alert(
              "Ultima confirmacion",
              "Esto es definitivo. Tendrias que empezar de cero.",
              [
                { text: "Cancelar", style: "cancel" },
                {
                  text: "Eliminar cuenta",
                  style: "destructive",
                  onPress: () => void eliminar(),
                },
              ]
            ),
        },
      ]
    );
  };

  return (
    <Pantalla edges={["top", "bottom"]}>
      <Contenido>
        <PerfilCabecera>
          <Pressable onPress={() => navigation.goBack()}>
            <BotonTextoEtiqueta>‹ Volver</BotonTextoEtiqueta>
          </Pressable>

          <Pressable onPress={() => void salir()}>
            <BotonTextoEtiqueta tono="peligro">Cerrar sesion</BotonTextoEtiqueta>
          </Pressable>
        </PerfilCabecera>

        <PerfilScroll showsVerticalScrollIndicator={false}>
          <PerfilBloque>
            <FotoBoton onPress={() => void elegirFoto()}>
              {fotoUrl ? (
                <FotoImagen source={{ uri: fotoUrl }} />
              ) : (
                <FotoInicial>{nombre.slice(0, 1).toUpperCase()}</FotoInicial>
              )}
            </FotoBoton>
            <FotoPie>Tocar para cambiar la foto</FotoPie>

            <Etiqueta>Nombre</Etiqueta>
            <CampoTexto
              value={nombre}
              onChangeText={setNombre}
              maxLength={40}
              placeholderTextColor={colors.textMuted}
            />
            <Subtitulo>{perfil.correo}</Subtitulo>

            {error ? <TextoError>{error}</TextoError> : null}

            <BotonPrincipal
              onPress={() => void guardar()}
              disabled={guardando}
              deshabilitado={guardando}
            >
              {guardando ? (
                <ActivityIndicator color={colors.surface} />
              ) : null}
              <BotonPrincipalTexto>Guardar perfil</BotonPrincipalTexto>
            </BotonPrincipal>

            <Separador alto={12} />

            <BotonConAviso>
              <BotonSecundario onPress={() => navigation.navigate("Amigos")}>
                <BotonSecundarioTexto>Amigos</BotonSecundarioTexto>
              </BotonSecundario>

              {avisosDeAmigos > 0 ? (
                <AvisoGlobo
                  accessibilityLabel={`${avisosDeAmigos} avisos de tus amigos`}
                >
                  <AvisoGloboTexto>
                    {avisosDeAmigos > 9 ? "9+" : avisosDeAmigos}
                  </AvisoGloboTexto>
                </AvisoGlobo>
              ) : null}
            </BotonConAviso>

            <Separador alto={12} />

            <BotonSecundario onPress={() => navigation.navigate("Estadisticas")}>
              <BotonSecundarioTexto>Tu historia</BotonSecundarioTexto>
            </BotonSecundario>

            <Separador alto={12} />

            <SeccionTitulo>Apariencia</SeccionTitulo>
            <ModoFila>
              {APARIENCIAS.map((opcion) => (
                <ModoCelda
                  key={opcion.valor}
                  activa={preferencia === opcion.valor}
                  onPress={() => cambiarPreferencia(opcion.valor)}
                >
                  <ModoTexto activa={preferencia === opcion.valor}>
                    {opcion.texto}
                  </ModoTexto>
                </ModoCelda>
              ))}
            </ModoFila>

            <Separador alto={20} />

            <SeccionTitulo>Avisos del dia</SeccionTitulo>
            <Subtitulo>
              Dos recordatorios sueltos, a las 8:10 y a las 20:10, con los
              habitos que te tocan ese dia. Los dias que no toca ninguno no
              suena nada. Aparte de la hora propia de cada habito.
            </Subtitulo>
            <ModoFila>
              {AVISOS.map((opcion) => (
                <ModoCelda
                  key={String(opcion.valor)}
                  activa={gestion.avisosDelDia === opcion.valor}
                  onPress={() => void gestion.cambiarAvisosDelDia(opcion.valor)}
                >
                  <ModoTexto activa={gestion.avisosDelDia === opcion.valor}>
                    {opcion.texto}
                  </ModoTexto>
                </ModoCelda>
              ))}
            </ModoFila>

            <Separador alto={20} />

            <Titulo>Emblemas</Titulo>
            <Subtitulo>
              Se ganan con dias seguidos en verde. Ninguno se pierde despues.
            </Subtitulo>
            <VitrinaEmblemas emblemas={perfil.emblemas} />

            <Separador alto={12} />

            <SeccionTitulo>Tus habitos</SeccionTitulo>

            {gestion.error ? <TextoError>{gestion.error}</TextoError> : null}

            {gestion.habitos.map((habito) =>
              gestion.enEdicion === habito.id && gestion.borrador && gestion.catalogo ? (
                <PerfilBloque key={habito.id}>
                  <EditorHabito
                    valor={gestion.borrador}
                    onChange={gestion.setBorrador}
                    iconos={gestion.catalogo.iconos}
                    colores={gestion.catalogo.colores}
                    etiqueta="Editando"
                    mostrarAjustes
                  />
                  <BotonPrincipal onPress={() => void gestion.guardarEdicion()}>
                    <BotonPrincipalTexto>Guardar cambios</BotonPrincipalTexto>
                  </BotonPrincipal>
                  <Pressable onPress={gestion.cerrarEdicion}>
                    <BotonTextoEtiqueta>Cancelar</BotonTextoEtiqueta>
                  </Pressable>
                </PerfilBloque>
              ) : (
                <HabitoFila key={habito.id}>
                  <IconoHabito
                    nombre={habito.icono}
                    color={colorDeHabito(habito.color)}
                    tamano={22}
                  />
                  <HabitoNombre>{habito.nombre}</HabitoNombre>

                  {habito.tipo === "obligatorio" ? (
                    <HabitoInsignia>del mes</HabitoInsignia>
                  ) : null}

                  {habito.privado ? (
                    <HabitoInsignia>privado</HabitoInsignia>
                  ) : null}

                  {habito.recordatorio ? (
                    <Pressable onPress={() => void gestion.probar(habito)}>
                      <BotonTextoEtiqueta>Probar aviso</BotonTextoEtiqueta>
                    </Pressable>
                  ) : null}

                  <Pressable onPress={() => gestion.abrirEdicion(habito)}>
                    <BotonTextoEtiqueta>Editar</BotonTextoEtiqueta>
                  </Pressable>

                  {gestion.esArchivable(habito) ? (
                    <Pressable onPress={() => void gestion.archivar(habito.id)}>
                      <BotonTextoEtiqueta tono="peligro">Archivar</BotonTextoEtiqueta>
                    </Pressable>
                  ) : null}
                </HabitoFila>
              )
            )}

            {gestion.enEdicion === "nuevo" && gestion.borrador && gestion.catalogo ? (
              <PerfilBloque>
                <EditorHabito
                  valor={gestion.borrador}
                  onChange={gestion.setBorrador}
                  iconos={gestion.catalogo.iconos}
                  colores={gestion.catalogo.colores}
                  etiqueta="Habito nuevo"
                  mostrarAjustes
                />
                <BotonPrincipal onPress={() => void gestion.guardarEdicion()}>
                  <BotonPrincipalTexto>Agregar</BotonPrincipalTexto>
                </BotonPrincipal>
                <Pressable onPress={gestion.cerrarEdicion}>
                  <BotonTextoEtiqueta>Cancelar</BotonTextoEtiqueta>
                </Pressable>
              </PerfilBloque>
            ) : gestion.hayCupo ? (
              <BotonSecundario onPress={gestion.abrirNuevo}>
                <BotonSecundarioTexto>Agregar habito opcional</BotonSecundarioTexto>
              </BotonSecundario>
            ) : (
              <Subtitulo>
                Llegaste al maximo de habitos activos. Archiva alguno para
                agregar otro.
              </Subtitulo>
            )}

            <Separador alto={20} />

            <PieAcciones>
              <BotonTexto onPress={() => void gestion.alternarArchivados()}>
                <BotonTextoEtiqueta>
                  {gestion.verArchivados
                    ? "Ocultar archivados"
                    : "Ver habitos archivados"}
                </BotonTextoEtiqueta>
              </BotonTexto>

              <BotonTexto onPress={() => void exportar()} disabled={guardando}>
                <BotonTextoEtiqueta>Exportar mis datos</BotonTextoEtiqueta>
              </BotonTexto>
            </PieAcciones>

            <PieAccionPeligro>
              <BotonTexto onPress={confirmarEliminarCuenta} disabled={guardando}>
                <BotonTextoEtiqueta tono="peligro">
                  Eliminar mi cuenta
                </BotonTextoEtiqueta>
              </BotonTexto>
            </PieAccionPeligro>

            {gestion.verArchivados ? (
              gestion.archivados.length === 0 ? (
                <Subtitulo>Todavia no has archivado ningun habito.</Subtitulo>
              ) : (
                gestion.archivados.map((habito) => (
                  <HabitoFila key={habito.id}>
                    <IconoHabito
                      nombre={habito.icono}
                      color={colors.textMuted}
                      tamano={22}
                    />
                    <HabitoNombre>{habito.nombre}</HabitoNombre>

                    {habito.privado ? (
                      <HabitoInsignia>privado</HabitoInsignia>
                    ) : null}

                    <Pressable onPress={() => void gestion.restaurar(habito.id)}>
                      <BotonTextoEtiqueta>Restaurar</BotonTextoEtiqueta>
                    </Pressable>
                  </HabitoFila>
                ))
              )
            ) : null}

            <Separador alto={40} />
          </PerfilBloque>
        </PerfilScroll>
      </Contenido>

      <AvisoFlotante
        texto={aviso ?? gestion.aviso}
        alTerminar={aviso ? limpiarAviso : gestion.limpiarAviso}
      />
    </Pantalla>
  );
};
