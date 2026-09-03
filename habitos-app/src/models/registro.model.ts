/** Un dia puede estar sin marcar, cumplido (verde) o fallado (rojo). */
export type EstadoDia = "vacio" | "cumplido" | "fallado";

export interface DiaMarcado {
  readonly fecha: string;
  readonly cumplido: boolean;
}

export interface RegistrosMes {
  readonly habitoId: string;
  readonly mes: string;
  readonly diasDelMes: number;
  readonly dias: readonly DiaMarcado[];
  readonly rachaActual: number;
  readonly mejorRacha: number;
}

export interface ResultadoMarcado {
  readonly fecha: string;
  readonly cumplido: boolean;
  readonly rachaActual: number;
  readonly mejorRacha: number;
  readonly emblemasNuevos: readonly string[];
}
