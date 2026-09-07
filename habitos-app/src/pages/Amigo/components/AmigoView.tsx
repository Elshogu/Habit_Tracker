import { Alert, ScrollView } from "react-native";
import { useNavigation, useRoute, type RouteProp } from "@react-navigation/native";
import { FadeIn } from "react-native-reanimated";
import { useTheme } from "styled-components/native";

import {
  AvisoFlotante,
  Cargando,
  IconoHabito,
  useColorDeHabito,
} from "@/components";
import type { RootStackParamList } from "@/navigation";
import {
  BotonTexto,
  BotonTextoEtiqueta,
  Contenido,
  Pantalla,
  Separador,
  TextoError,
  type HabitColorKey,
} from "@/styled-components";

import { useAmigo } from "../hooks";
import {
  AmigoCabecera,
  AvisoVacio,
  Ficha,
  FichaAvatar,
  FichaDesde,
  FichaFoto,
  FichaInicial,
  FichaNombre,
  HabitoDatos,
  HabitoDetalle,
  HabitoNombre,
  HabitoTarjeta,
  RachaEtiqueta,
  RachaMedalla,
  RachaNumero,
  ResumenEtiqueta,
  ResumenFila,
  ResumenNumero,
  ResumenTarjeta,
  SeccionTitulo,
  ToqueBoton,
  ToqueEtiqueta,
  ToqueSimbolo,
  ToquesFila,
} from "../styled-components";

// El mismo criterio que la lista: color estable por usuario, sin guardarlo.
const tonoDe = (
  usuarioId: string,
  paleta: Record<HabitColorKey, string>
): string => {
  const tonos = Object.values(paleta);
  const suma = [...usuarioId].reduce((total, letra) => total + letra.charCodeAt(0), 0);

  return tonos[suma % tonos.length] ?? paleta.ambar;
};

const desde = (iso: string): string => {
  const fecha = new Date(iso);

  if (Number.isNaN(fecha.getTime())) {
    return "";
  }

  return fecha.toLocaleDateString("es", { month: "long", year: "numeric" });
};

export const AmigoView = () => {
  const navigation = useNavigation();
  const { params } = useRoute<RouteProp<RootStackParamList, "Amigo">>();
  const { colors } = useTheme();
  const colorDeHabito = useColorDeHabito();
  const { amigo, cargando, error, aviso, tocando, limpiarAviso, tocar, quitar } =
    useAmigo(params.amistadId);

  if (cargando) {
    return (
      <Pantalla edges={["top", "bottom"]}>
        <Cargando alto={420} />
      </Pantalla>
    );
  }

  const confirmarQuitar = (): void => {
    Alert.alert(
      "Quitar de mis amigos",
      "Dejaran de verse las rachas. Se puede volver a agregar con el codigo.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Quitar",
          style: "destructive",
          onPress: () => {
            void quitar().then((hecho) => {
              if (hecho) {
                navigation.goBack();
              }
            });
          },
        },
      ]
    );
  };

  return (
    <Pantalla edges={["top", "bottom"]}>
      <Contenido>
        <ScrollView showsVerticalScrollIndicator={false}>
          <AmigoCabecera>
            <BotonTexto onPress={() => navigation.goBack()}>
              <BotonTextoEtiqueta>Volver</BotonTextoEtiqueta>
            </BotonTexto>
          </AmigoCabecera>

          {error ? <TextoError>{error}</TextoError> : null}

          {amigo ? (
            <>
              <Ficha>
                <FichaAvatar tono={tonoDe(amigo.usuarioId, colors.habit)}>
                  {amigo.fotoUrl ? (
                    <FichaFoto source={{ uri: amigo.fotoUrl }} />
                  ) : (
                    <FichaInicial>
                      {amigo.nombre.trim().charAt(0).toUpperCase()}
                    </FichaInicial>
                  )}
                </FichaAvatar>

                <FichaNombre>{amigo.nombre}</FichaNombre>

                {desde(amigo.amigosDesde) ? (
                  <FichaDesde>Amigos desde {desde(amigo.amigosDesde)}</FichaDesde>
                ) : null}
              </Ficha>

              <ResumenFila>
                <ResumenTarjeta>
                  <ResumenNumero>{amigo.mejorRacha}</ResumenNumero>
                  <ResumenEtiqueta>mejor racha</ResumenEtiqueta>
                </ResumenTarjeta>
                <ResumenTarjeta>
                  <ResumenNumero>{amigo.diasCumplidos}</ResumenNumero>
                  <ResumenEtiqueta>dias en verde</ResumenEtiqueta>
                </ResumenTarjeta>
                <ResumenTarjeta>
                  <ResumenNumero>{amigo.habitos.length}</ResumenNumero>
                  <ResumenEtiqueta>habitos</ResumenEtiqueta>
                </ResumenTarjeta>
              </ResumenFila>

              <ToquesFila>
                <ToqueBoton
                  onPress={() => void tocar("animo")}
                  disabled={tocando}
                  accessibilityRole="button"
                  accessibilityLabel="Enviar animo"
                >
                  <ToqueSimbolo>💪</ToqueSimbolo>
                  <ToqueEtiqueta>Mandar animo</ToqueEtiqueta>
                </ToqueBoton>

                <ToqueBoton
                  onPress={() => void tocar("felicitacion")}
                  disabled={tocando}
                  accessibilityRole="button"
                  accessibilityLabel="Enviar felicitacion"
                >
                  <ToqueSimbolo>🎉</ToqueSimbolo>
                  <ToqueEtiqueta>Felicitar</ToqueEtiqueta>
                </ToqueBoton>
              </ToquesFila>

              <SeccionTitulo>Sus habitos</SeccionTitulo>

              {amigo.habitos.length === 0 ? (
                <AvisoVacio>
                  No hay nada que ver aqui. O todavia no lleva habitos, o los
                  tiene todos en privado.
                </AvisoVacio>
              ) : (
                amigo.habitos.map((habito, indice) => (
                  <HabitoTarjeta
                    key={habito.habitoId}
                    entering={FadeIn.delay(indice * 50).duration(280)}
                  >
                    <IconoHabito
                      nombre={habito.icono}
                      color={colorDeHabito(habito.color)}
                      tamano={22}
                    />

                    <HabitoDatos>
                      <HabitoNombre numberOfLines={1}>
                        {habito.nombre}
                      </HabitoNombre>
                      <HabitoDetalle>
                        mejor {habito.mejorRacha} · {habito.diasCumplidos} dias
                        marcados
                      </HabitoDetalle>
                    </HabitoDatos>

                    <RachaMedalla>
                      <RachaNumero>{habito.rachaActual}</RachaNumero>
                      <RachaEtiqueta>
                        {habito.rachaActual === 1 ? "dia" : "dias"}
                      </RachaEtiqueta>
                    </RachaMedalla>
                  </HabitoTarjeta>
                ))
              )}

              <Separador alto={28} />

              <BotonTexto onPress={confirmarQuitar}>
                <BotonTextoEtiqueta tono="peligro">
                  Quitar de mis amigos
                </BotonTextoEtiqueta>
              </BotonTexto>
            </>
          ) : null}

          <Separador alto={40} />
        </ScrollView>
      </Contenido>

      <AvisoFlotante texto={aviso} alTerminar={limpiarAviso} />
    </Pantalla>
  );
};
