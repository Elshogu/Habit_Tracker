export type Meridiano = "AM" | "PM";

export interface Hora12 {
  readonly hora: string;
  readonly minuto: string;
  readonly meridiano: Meridiano;
}

export const HORAS_12 = Array.from({ length: 12 }, (_, i) => String(i + 1));

export const MINUTOS_60 = Array.from({ length: 60 }, (_, i) =>
  String(i).padStart(2, "0")
);

export const MERIDIANOS: readonly Meridiano[] = ["AM", "PM"];

const POR_DEFECTO: Hora12 = { hora: "8", minuto: "00", meridiano: "AM" };

// El reloj de 12 no tiene un 0: la medianoche es 12 AM y el mediodia 12 PM. Es
// justo donde se equivoca un +12 ingenuo, asi que las dos van aparte.
export const a12 = (recordatorio: string | null | undefined): Hora12 => {
  if (!recordatorio) {
    return POR_DEFECTO;
  }

  const [horaTexto, minutoTexto] = recordatorio.split(":");
  const hora24 = Number(horaTexto);

  if (!Number.isInteger(hora24) || hora24 < 0 || hora24 > 23) {
    return POR_DEFECTO;
  }

  const meridiano: Meridiano = hora24 < 12 ? "AM" : "PM";
  const hora12 = hora24 % 12 === 0 ? 12 : hora24 % 12;

  return {
    hora: String(hora12),
    minuto: (minutoTexto ?? "00").padStart(2, "0"),
    meridiano,
  };
};

/** De vuelta al "HH:MM" de 24 horas, que es lo que guarda el servidor. */
export const a24 = (
  hora: string,
  minuto: string,
  meridiano: Meridiano
): string => {
  const hora12 = Number(hora);

  if (!Number.isInteger(hora12) || hora12 < 1 || hora12 > 12) {
    return "08:00";
  }

  // 12 AM son las 00 y 12 PM son las 12: las dos rompen la regla de "suma 12
  // si es PM", asi que el 12 se trata antes que el resto.
  const base = hora12 === 12 ? 0 : hora12;
  const hora24 = meridiano === "PM" ? base + 12 : base;

  return `${String(hora24).padStart(2, "0")}:${minuto.padStart(2, "0")}`;
};
