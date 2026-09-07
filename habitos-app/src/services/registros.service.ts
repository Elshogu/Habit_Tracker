import { peticionAutenticada } from "@/interceptors";

export interface DiaMarcadoDTO {
  readonly fecha: string;
  readonly cumplido: boolean;
}

export interface RegistrosMesDTO {
  readonly habitoId: string;
  readonly mes: string;
  readonly diasDelMes: number;
  readonly dias: readonly DiaMarcadoDTO[];
  readonly rachaActual: number;
  readonly mejorRacha: number;
  readonly diasGracia: readonly string[];
  readonly comodinDisponible?: boolean;
}

export interface ResultadoMarcadoDTO {
  readonly fecha: string;
  readonly cumplido: boolean;
  readonly rachaActual: number;
  readonly mejorRacha: number;
  readonly emblemasNuevos: readonly string[];
  readonly diasGracia: readonly string[];
  readonly comodinDisponible?: boolean;
}

export const obtenerRegistrosMes = (
  habitoId: string,
  mes: string
): Promise<RegistrosMesDTO> =>
  peticionAutenticada<RegistrosMesDTO>("registros/mes", {
    query: { habitoId, mes },
  });

export const marcarDia = (
  habitoId: string,
  fecha: string,
  cumplido: boolean,
  usarComodin = false
): Promise<ResultadoMarcadoDTO> =>
  peticionAutenticada<ResultadoMarcadoDTO>("registros", {
    metodo: "PUT",
    body: { habitoId, fecha, cumplido, usarComodin },
  });

export interface ResultadoLimpiadoDTO {
  readonly fecha: string;
  readonly rachaActual: number;
  readonly diasGracia: readonly string[];
}

export const limpiarDia = (
  habitoId: string,
  fecha: string
): Promise<ResultadoLimpiadoDTO> =>
  peticionAutenticada<ResultadoLimpiadoDTO>("registros", {
    metodo: "DELETE",
    body: { habitoId, fecha },
  });

export interface EstadisticaHabitoDTO {
  readonly habitoId: string;
  readonly nombre: string;
  readonly icono: string;
  readonly color: string;
  readonly privado: boolean;
  readonly cumplidos: number;
  readonly fallados: number;
  readonly queTocaban: number;
  readonly porcentaje: number;
  readonly rachaActual: number;
  readonly mejorRacha: number;
}

export interface EstadisticaMesDTO {
  readonly mes: string;
  readonly cumplidos: number;
  readonly fallados: number;
  readonly queTocaban: number;
  readonly porcentaje: number;
}

export interface EstadisticasDTO {
  readonly desde: string;
  readonly habitos: readonly EstadisticaHabitoDTO[];
  readonly meses: readonly EstadisticaMesDTO[];
  readonly totalCumplidos: number;
  readonly totalFallados: number;
  readonly mejorRachaGlobal: number;
}

export const obtenerEstadisticas = (meses = 6): Promise<EstadisticasDTO> =>
  peticionAutenticada<EstadisticasDTO>("registros/estadisticas", {
    query: { meses: String(meses) },
  });
