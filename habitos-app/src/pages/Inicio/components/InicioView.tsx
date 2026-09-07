import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Alert, useWindowDimensions } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { FadeIn, runOnJS } from "react-native-reanimated";

import { Cargando } from "@/components";
import { useAuth, useSolicitudesPendientes } from "@/hooks";
import type { RootStackParamList } from "@/navigation";
import {
  Contenido,
  Pantalla,
  TextoError,
} from "@/styled-components";
import {
  desplazarMes,
  diaDelMes,
  diasDelMes,
  hoyLocal,
  mesActualLocal,
  nombreMes,
} from "@/utilities";

import { precargarEspirales, useEspiralMes, useHabitosActivos } from "../hooks";
import { estadoComodin, fraseAlAzar } from "../models";
import {
  AvatarBoton,
  AvatarImagen,
  AvatarInicial,
  AvisoVacio,
  BarraMes,
  EspiralContenedor,
  FlechaMes,
  FlechaTexto,
  AvatarConAviso,
  AvisoGlobo,
  AvisoGloboTexto,
  InicioBloqueHabito,
  InicioCabecera,
  InicioFilaAvatar,
  InicioEtiquetaTipo,
  InicioTituloHabito,
  MesTexto,
  RaizInicio,
} from "../styled-components";

import { CarruselHabitos } from "./CarruselHabitos";
import { CelebracionEmblema } from "./CelebracionEmblema";
import { EspiralMes } from "./EspiralMes";
import { PieMotivacion } from "./PieMotivacion";
import { SelectorDia } from "./SelectorDia";

const DISTANCIA_SWIPE = 60;

export const InicioView = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { sesion } = useAuth();
  const { width } = useWindowDimensions();

  const { habitos, cargando, error, recargar } = useHabitosActivos();
  const solicitudesPendientes = useSolicitudesPendientes();
  const [indiceActivo, setIndiceActivo] = useState(0);
  const [mes, setMes] = useState(mesActualLocal());
  // Se sortea al montar y otra vez en cada vuelta a la pantalla: la frase
  // tiene que ser distinta cada vez que se abre la vista, no una por dia.
  const [frase, setFrase] = useState(fraseAlAzar);
  const [fechaSeleccionada, setFechaSeleccionada] = useState<string | undefined>(
    undefined
  );

  // Si se archivo el ultimo habito de la lista el indice guardado se sale del
  // arreglo; se recorta en vez de quedarse en una pantalla vacia.
  const indiceSeguro =
    habitos.length === 0 ? 0 : Math.min(indiceActivo, habitos.length - 1);
  const habitoActivo = habitos[indiceSeguro];

  const {
    estados,
    diasGracia,
    comodinDisponible,
    rachaActual,
    marcar,
    limpiar,
    error: errorMes,
    emblemasNuevos,
    limpiarEmblemas,
    invalidar,
  } = useEspiralMes(habitoActivo?.id, mes);

  const lado = useMemo(() => Math.min(width - 32, 380), [width]);

  // Al volver del perfil los habitos pueden haber cambiado (renombrados,
  // archivados, uno nuevo). El primer foco se salta porque el hook ya cargo al
  // montarse.
  const primerFoco = useRef(true);

  useFocusEffect(
    useCallback(() => {
      if (primerFoco.current) {
        primerFoco.current = false;

        return;
      }

      setFrase((previa) => fraseAlAzar(previa));
      invalidar();
      void recargar();
    }, [recargar, invalidar])
  );

  const cambiarHabito = useCallback(
    (delta: number) => {
      setIndiceActivo((previo) => {
        if (habitos.length === 0) {
          return previo;
        }

        // Se envuelve: pasado el ultimo habito se vuelve al primero, que es lo
        // que la gente espera de un carrusel.
        return (previo + delta + habitos.length) % habitos.length;
      });
    },
    [habitos.length]
  );

  const gesto = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetX([-20, 20])
        // El gesto se sigue en el hilo de UI y solo el cambio de habito cruza
        // a JavaScript. Con runOnJS(true) todo el seguimiento pasaba por JS y
        // el swipe se atascaba cada vez que ese hilo estaba ocupado.
        .onEnd((evento) => {
          "worklet";

          if (evento.translationX < -DISTANCIA_SWIPE) {
            runOnJS(cambiarHabito)(1);

            return;
          }

          if (evento.translationX > DISTANCIA_SWIPE) {
            runOnJS(cambiarHabito)(-1);
          }
        }),
    [cambiarHabito]
  );

  const mesEnCurso = mesActualLocal();
  const puedeAvanzarMes = mes < mesEnCurso;

  // En el mes en curso el avance se mide contra los dias que ya pasaron, no
  // contra el mes completo: "3 de 5" motiva, "3 de 31" a mitad de mes no.
  const diasTranscurridos =
    mes === mesEnCurso ? diaDelMes(hoyLocal()) : diasDelMes(mes);

  const diasCumplidos = useMemo(
    () =>
      [...estados.values()].filter((estado) => estado === "cumplido").length,
    [estados]
  );

  const comodin = useMemo(
    () => estadoComodin(diasGracia, mes),
    [diasGracia, mes]
  );

  // En cuanto se sabe la lista se trae el mes de todos, en paralelo. Asi pasar
  // de un habito a otro pinta al instante en vez de esperar la ida y vuelta.
  useEffect(() => {
    if (habitos.length === 0) {
      return;
    }

    void precargarEspirales(
      habitos.map((habito) => habito.id),
      mes
    );
  }, [habitos, mes]);

  if (cargando) {
    return (
      <Pantalla edges={["top", "bottom"]}>
        <Cargando alto={420} />
      </Pantalla>
    );
  }

  return (
    <RaizInicio>
      <Pantalla edges={["top", "bottom"]}>
        <Contenido>
          <InicioCabecera>
            <InicioFilaAvatar>
              <AvatarConAviso>
                <AvatarBoton onPress={() => navigation.navigate("Perfil")}>
                  {sesion?.fotoUrl ? (
                    <AvatarImagen source={{ uri: sesion.fotoUrl }} />
                  ) : (
                    <AvatarInicial>
                      {(sesion?.nombre ?? "?").slice(0, 1).toUpperCase()}
                    </AvatarInicial>
                  )}
                </AvatarBoton>

                {solicitudesPendientes > 0 ? (
                  <AvisoGlobo
                    accessibilityLabel={`${solicitudesPendientes} avisos de tus amigos`}
                  >
                    <AvisoGloboTexto>
                      {solicitudesPendientes > 9 ? "9+" : solicitudesPendientes}
                    </AvisoGloboTexto>
                  </AvisoGlobo>
                ) : null}
              </AvatarConAviso>
            </InicioFilaAvatar>

            <InicioBloqueHabito>
              <InicioEtiquetaTipo>
                {habitoActivo?.tipo === "obligatorio"
                  ? "Obligatorio del mes"
                  : "Opcional"}
              </InicioEtiquetaTipo>
              <InicioTituloHabito numberOfLines={2} ellipsizeMode="tail">
                {habitoActivo?.nombre ?? "Sin habitos"}
              </InicioTituloHabito>
            </InicioBloqueHabito>
          </InicioCabecera>

          <BarraMes>
            <FlechaMes onPress={() => setMes(desplazarMes(mes, -1))}>
              <FlechaTexto>‹</FlechaTexto>
            </FlechaMes>

            <MesTexto>{nombreMes(mes)}</MesTexto>

            <FlechaMes
              onPress={() => puedeAvanzarMes && setMes(desplazarMes(mes, 1))}
              apagada={!puedeAvanzarMes}
              disabled={!puedeAvanzarMes}
            >
              <FlechaTexto>›</FlechaTexto>
            </FlechaMes>
          </BarraMes>

          {error ? <TextoError>{error}</TextoError> : null}
          {errorMes ? <TextoError>{errorMes}</TextoError> : null}

          {habitoActivo ? (
            <GestureDetector gesture={gesto}>
              {/* La clave lleva solo el mes. Al cambiar de habito los
                  cuadritos siguen montados y solo transicionan de color;
                  incluir el id remontaba los 31 y con ellos sus animaciones
                  de entrada. */}
              <EspiralContenedor
                key={mes}
                entering={FadeIn.duration(240)}
              >
                <EspiralMes
                  mes={mes}
                  lado={lado}
                  estados={estados}
                  diasGracia={diasGracia}
                  rachaActual={rachaActual}
                  generacion={habitoActivo.id}
                  frecuencia={habitoActivo.frecuencia}
                  onSeleccionarDia={setFechaSeleccionada}
                />
              </EspiralContenedor>
            </GestureDetector>
          ) : (
            <AvisoVacio>
              Todavia no tienes habitos activos. Agrega uno desde tu perfil.
            </AvisoVacio>
          )}

          <CarruselHabitos
            habitos={habitos}
            indiceActivo={indiceSeguro}
            onSeleccionar={setIndiceActivo}
          />

          {habitoActivo ? (
            <PieMotivacion
              diasCumplidos={diasCumplidos}
              diasTranscurridos={diasTranscurridos}
              comodin={comodin.texto}
              frase={frase}
            />
          ) : null}
        </Contenido>

        {emblemasNuevos.length > 0 ? (
          <CelebracionEmblema
            codigos={emblemasNuevos}
            alCerrar={limpiarEmblemas}
          />
        ) : null}
      </Pantalla>

      <SelectorDia
        fecha={fechaSeleccionada}
        estado={
          fechaSeleccionada
            ? estados.get(fechaSeleccionada) ?? "vacio"
            : "vacio"
        }
        salvadoPorComodin={
          fechaSeleccionada ? diasGracia.has(fechaSeleccionada) : false
        }
        titulo={habitoActivo?.nombre ?? ""}
        onMarcar={(cumplido) => {
          const fecha = fechaSeleccionada;

          setFechaSeleccionada(undefined);

          if (!fecha) {
            return;
          }

          // Un rojo rompe la racha. Si queda comodin ese mes se pregunta antes
          // en vez de gastarlo por su cuenta: es del usuario y solo hay uno.
          if (!cumplido && comodinDisponible) {
            Alert.alert(
              "Fallaste ese dia",
              "Tu racha se corta aqui. Te queda el comodin de este mes: puedes " +
                "gastarlo para que este fallo no la rompa.",
              [
                {
                  text: "Que se rompa",
                  style: "destructive",
                  onPress: () => void marcar(fecha, false),
                },
                {
                  text: "Usar comodin",
                  onPress: () => void marcar(fecha, false, true),
                },
              ]
            );

            return;
          }

          void marcar(fecha, cumplido);
        }}
        onLimpiar={() => {
          if (fechaSeleccionada) {
            void limpiar(fechaSeleccionada);
          }

          setFechaSeleccionada(undefined);
        }}
        onCerrar={() => setFechaSeleccionada(undefined)}
      />
    </RaizInicio>
  );
};
