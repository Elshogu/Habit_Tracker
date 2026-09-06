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
}

export interface ResultadoMarcadoDTO {
  readonly fecha: string;
  readonly cumplido: boolean;
  readonly rachaActual: number;
  readonly mejorRacha: number;
  readonly emblemasNuevos: readonly string[];
  readonly diasGracia: readonly string[];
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
  cumplido: boolean
): Promise<ResultadoMarcadoDTO> =>
  peticionAutenticada<ResultadoMarcadoDTO>("registros", {
    metodo: "PUT",
    body: { habitoId, fecha, cumplido },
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
