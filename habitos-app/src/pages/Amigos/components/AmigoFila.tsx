import { Pressable } from "react-native";
import { FadeIn, FadeOut } from "react-native-reanimated";

import type { Amigo } from "@/models";
import { habitColors } from "@/styled-components";

import {
  AmigoAvatar,
  AmigoDatos,
  AmigoDetalle,
  AmigoFoto,
  AmigoInicial,
  AmigoNombre,
  AmigoTarjeta,
  RachaEtiqueta,
  RachaMedalla,
  RachaNumero,
} from "../styled-components";

const TONOS = Object.values(habitColors);

// Color estable por usuario: el mismo amigo se ve siempre igual sin guardar
// nada, y dos amigos seguidos rara vez repiten tono.
const tonoDe = (usuarioId: string): string => {
  const suma = [...usuarioId].reduce((total, letra) => total + letra.charCodeAt(0), 0);

  return TONOS[suma % TONOS.length] ?? habitColors.ambar;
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
  alMantenerPulsado,
}: {
  amigo: Amigo;
  indice: number;
  alMantenerPulsado: () => void;
}) => (
  <AmigoTarjeta
    entering={FadeIn.delay(indice * 50).duration(280)}
    exiting={FadeOut.duration(200)}
  >
    <AmigoAvatar tono={tonoDe(amigo.usuarioId)}>
      {amigo.fotoUrl ? (
        <AmigoFoto source={{ uri: amigo.fotoUrl }} />
      ) : (
        <AmigoInicial>{amigo.nombre.trim().charAt(0).toUpperCase()}</AmigoInicial>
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

    {/* Quitar a alguien vive en el mantener pulsado, no en el toque: es
        destructivo y no debe pasar por un roce. */}
    <Pressable onLongPress={alMantenerPulsado} delayLongPress={500}>
      <RachaMedalla>
        <RachaNumero>{amigo.mejorRacha}</RachaNumero>
        <RachaEtiqueta>{amigo.mejorRacha === 1 ? "dia" : "dias"}</RachaEtiqueta>
      </RachaMedalla>
    </Pressable>
  </AmigoTarjeta>
);
