import { FadeIn } from "react-native-reanimated";
import { useTheme } from "styled-components/native";

import { IconoHabito } from "@/components";
import type { Emblema } from "@/models";

import { EMBLEMAS } from "../models";
import {
  EmblemaDetalle,
  EmblemaSlot,
  EmblemaTarjeta,
  EmblemaTitulo,
  VitrinaEmblemas as Vitrina,
} from "../styled-components";

// Se muestran todos, incluidos los que faltan, apagados: ver el siguiente
// escalon motiva mas que ver solo lo conseguido.
export const VitrinaEmblemas = ({
  emblemas,
}: {
  emblemas: readonly Emblema[];
}) => {
  const { colors } = useTheme();
  const obtenidos = new Set(emblemas.map((emblema) => emblema.codigo));

  return (
    <Vitrina>
      {EMBLEMAS.map((definicion, indice) => {
        const obtenido = obtenidos.has(definicion.codigo);

        return (
          <EmblemaSlot
            key={definicion.codigo}
            entering={FadeIn.delay(indice * 60).duration(260)}
          >
            <EmblemaTarjeta obtenido={obtenido}>
              <IconoHabito
                nombre={definicion.icono}
                color={obtenido ? colors.accentDark : colors.textMuted}
                tamano={26}
              />
              <EmblemaTitulo>{definicion.titulo}</EmblemaTitulo>
              <EmblemaDetalle>{definicion.descripcion}</EmblemaDetalle>
            </EmblemaTarjeta>
          </EmblemaSlot>
        );
      })}
    </Vitrina>
  );
};
