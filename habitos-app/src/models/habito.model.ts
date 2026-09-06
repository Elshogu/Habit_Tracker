export type TipoHabito = "obligatorio" | "opcional";

export type ModoFrecuencia = "diario" | "diasSemana" | "vecesSemana";

export interface Frecuencia {
  readonly modo: ModoFrecuencia;
  /** 0 = domingo … 6 = sabado. Solo aplica en diasSemana. */
  readonly diasSemana: readonly number[];
  /** 1 a 7. Solo aplica en vecesSemana. */
  readonly vecesPorSemana: number;
}

export const FRECUENCIA_DIARIA: Frecuencia = {
  modo: "diario",
  diasSemana: [],
  vecesPorSemana: 0,
};

export interface Habito {
  readonly id: string;
  readonly nombre: string;
  readonly icono: string;
  readonly color: string;
  readonly tipo: TipoHabito;
  readonly mesAsignado: string | null;
  readonly orden: number;
  readonly privado: boolean;
  /** Hora "HH:MM" del aviso diario; null si no recuerda nada. */
  readonly recordatorio: string | null;
  readonly frecuencia: Frecuencia;
}

export interface HabitoElegido {
  readonly nombre: string;
  readonly icono: string;
  readonly color: string;
  readonly privado?: boolean;
  readonly recordatorio?: string | null;
  readonly frecuencia?: Frecuencia;
}

export interface Catalogo {
  readonly iconos: readonly string[];
  readonly colores: readonly string[];
  readonly limiteActivos: number;
  readonly obligatoriosPorMes: number;
}
