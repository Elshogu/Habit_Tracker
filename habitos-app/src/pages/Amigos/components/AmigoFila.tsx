import { FadeIn, FadeOut } from "react-native-reanimated";
import { useTheme } from "styled-components/native";

import type { Amigo } from "@/models";
import type { HabitColorKey } from "@/styled-components";

import {
  AmigoAvatar,
  AmigoDatos,
  AmigoDetalle,
  AmigoFoto,
  AmigoInicial,
  AmigoNombre,
  AmigoTarjeta,
  AmigoToque,
  RachaEtiqueta,
  RachaMedalla,
  RachaNumero,
} from "../styled-components";

// Color estable por usuario: el mismo amigo se ve siempre igual sin guardar
// nada, y dos amigos seguidos rara vez repiten tono. La paleta entra por
// parametro porque en oscuro son otros doce tonos.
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

export const AmigoFila = ({
  amigo,
  indice,
  alTocar,
  alMantenerPulsado,
}: {
  amigo: Amigo;
  indice: number;
  alTocar: () => void;
  alMantenerPulsado: () => void;
}) => {
  const { colors } = useTheme();

  return (
    <AmigoTarjeta
      entering={FadeIn.delay(indice * 50).duration(280)}
      exiting={FadeOut.duration(200)}
    >
      {/* Un toque abre la ficha. Quitar a alguien sigue en el mantener
          pulsado: es destructivo y no debe pasar por un roce. */}
      <AmigoToque
        onPress={alTocar}
        onLongPress={alMantenerPulsado}
        delayLongPress={500}
      >
        <AmigoAvatar tono={tonoDe(amigo.usuarioId, colors.habit)}>
          {amigo.fotoUrl ? (
            <AmigoFoto source={{ uri: amigo.fotoUrl }} />
          ) : (
            <AmigoInicial>
              {amigo.nombre.trim().charAt(0).toUpperCase()}
            </AmigoInicial>
          )}
        </AmigoAvatar>

        <AmigoDatos>
          <AmigoNombre numberOfLines={1}>{amigo.nombre}</AmigoNombre>
          <AmigoDetalle>
            {amigo.habitosVisibles === 1
              ? "1 habito"
              : `${amigo.habitosVisibles} habitos`}
            {desde(amigo.amigosDesde) ? ` · desde ${desde(amigo.amigosDesde)}` : ""}
          </AmigoDetalle>
        </AmigoDatos>
      </AmigoToque>

      <RachaMedalla>
        <RachaNumero>{amigo.mejorRacha}</RachaNumero>
        <RachaEtiqueta>{amigo.mejorRacha === 1 ? "dia" : "dias"}</RachaEtiqueta>
      </RachaMedalla>
    </AmigoTarjeta>
  );
};
