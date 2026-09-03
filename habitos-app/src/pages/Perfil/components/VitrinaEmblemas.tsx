import { FadeInDown } from "react-native-reanimated";

import { IconoHabito } from "@/components";
import type { Emblema } from "@/models";
import { theme } from "@/styled-components";

import { EMBLEMAS } from "../models";
import {
  EmblemaDetalle,
  EmblemaTarjeta,
  EmblemaTitulo,
  VitrinaEmblemas as Vitrina,
} from "../styled-components";

/**
 * Se muestran todos los emblemas, incluidos los que faltan, apagados: ver el
 * siguiente escalon motiva mas que ver solo lo ya conseguido.
 */
export const VitrinaEmblemas = ({
  emblemas,
}: {
  emblemas: readonly Emblema[];
}) => {
  const obtenidos = new Set(emblemas.map((emblema) => emblema.codigo));

  return (
    <Vitrina>
      {EMBLEMAS.map((definicion, indice) => {
        const obtenido = obtenidos.has(definicion.codigo);

        return (
          <EmblemaTarjeta
            key={definicion.codigo}
            obtenido={obtenido}
            entering={FadeInDown.delay(indice * 60).springify()}
          >
            <IconoHabito
              nombre={definicion.icono}
              color={obtenido ? theme.colors.accentDark : theme.colors.textMuted}
              tamano={26}
            />
            <EmblemaTitulo>{definicion.titulo}</EmblemaTitulo>
            <EmblemaDetalle>{definicion.descripcion}</EmblemaDetalle>
          </EmblemaTarjeta>
        );
      })}
    </Vitrina>
  );
};
