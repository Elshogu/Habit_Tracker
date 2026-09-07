import { ScrollView } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { FadeIn } from "react-native-reanimated";

import { Cargando, IconoHabito, useColorDeHabito } from "@/components";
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

import { useEstadisticas } from "../hooks";
import {
  AvisoVacio,
  BarraFondo,
  BarraRelleno,
  EstadisticasCabecera,
  HabitoCabecera,
  HabitoDetalle,
  HabitoNombre,
  HabitoPorcentaje,
  HabitoTarjeta,
  MesBarra,
  MesColumna,
  MesEtiqueta,
  MesesFila,
  MesValor,
  ResumenEtiqueta,
  ResumenFila,
  ResumenNumero,
  ResumenTarjeta,
  SeccionTitulo,
} from "../styled-components";

const NOMBRES_MES = [
  "ene", "feb", "mar", "abr", "may", "jun",
  "jul", "ago", "sep", "oct", "nov", "dic",
];

const ALTO_MAXIMO = 80;

const etiquetaMes = (mes: string): string => {
  const numero = Number(mes.slice(5, 7));

  return NOMBRES_MES[numero - 1] ?? mes;
};

export const EstadisticasView = () => {
  const navigation = useNavigation();
  const colorDeHabito = useColorDeHabito();
  const { datos, cargando, error } = useEstadisticas();

  if (cargando) {
    return (
      <Pantalla edges={["top", "bottom"]}>
        <Cargando alto={420} />
      </Pantalla>
    );
  }

  return (
    <Pantalla edges={["top", "bottom"]}>
      <Contenido>
        <ScrollView showsVerticalScrollIndicator={false}>
          <EstadisticasCabecera>
            <BotonTexto onPress={() => navigation.goBack()}>
              <BotonTextoEtiqueta>Volver</BotonTextoEtiqueta>
            </BotonTexto>

            <Titulo>Tu historia</Titulo>
            <Subtitulo>Los ultimos seis meses, hábito por hábito.</Subtitulo>
          </EstadisticasCabecera>

          {error ? <TextoError>{error}</TextoError> : null}

          {datos ? (
            <>
              <ResumenFila>
                <ResumenTarjeta>
                  <ResumenNumero>{datos.totalCumplidos}</ResumenNumero>
                  <ResumenEtiqueta>dias en verde</ResumenEtiqueta>
                </ResumenTarjeta>
                <ResumenTarjeta>
                  <ResumenNumero>{datos.totalFallados}</ResumenNumero>
                  <ResumenEtiqueta>en rojo</ResumenEtiqueta>
                </ResumenTarjeta>
                <ResumenTarjeta>
                  <ResumenNumero>{datos.mejorRachaGlobal}</ResumenNumero>
                  <ResumenEtiqueta>mejor racha</ResumenEtiqueta>
                </ResumenTarjeta>
              </ResumenFila>

              <SeccionTitulo>Mes a mes</SeccionTitulo>

              <MesesFila>
                {datos.meses.map((mes) => (
                  <MesColumna key={mes.mes}>
                    <MesValor>{mes.porcentaje}%</MesValor>
                    <MesBarra
                      alto={(mes.porcentaje / 100) * ALTO_MAXIMO}
                      entering={FadeIn.duration(320)}
                    />
                    <MesEtiqueta>{etiquetaMes(mes.mes)}</MesEtiqueta>
                  </MesColumna>
                ))}
              </MesesFila>

              <SeccionTitulo>Por hábito</SeccionTitulo>

              {datos.habitos.length === 0 ? (
                <AvisoVacio>
                  Todavia no hay nada que contar. Marca algunos dias y vuelve.
                </AvisoVacio>
              ) : (
                datos.habitos.map((habito, indice) => (
                  <HabitoTarjeta
                    key={habito.habitoId}
                    entering={FadeIn.delay(indice * 60).duration(280)}
                  >
                    <HabitoCabecera>
                      <IconoHabito
                        nombre={habito.icono}
                        color={colorDeHabito(habito.color)}
                        tamano={20}
                      />
                      <HabitoNombre numberOfLines={1}>
                        {habito.nombre}
                      </HabitoNombre>
                      <HabitoPorcentaje>{habito.porcentaje}%</HabitoPorcentaje>
                    </HabitoCabecera>

                    <BarraFondo>
                      <BarraRelleno
                        porcentaje={habito.porcentaje}
                        tono={colorDeHabito(habito.color)}
                      />
                    </BarraFondo>

                    <HabitoDetalle>
                      {habito.cumplidos} de {habito.queTocaban} dias · racha de{" "}
                      {habito.rachaActual} · mejor {habito.mejorRacha}
                    </HabitoDetalle>
                  </HabitoTarjeta>
                ))
              )}
            </>
          ) : null}

          <Separador alto={40} />
        </ScrollView>
      </Contenido>
    </Pantalla>
  );
};
