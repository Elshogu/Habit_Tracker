import { peticionAutenticada } from "@/interceptors";
import type { HabitoElegido } from "@/models";

import type { HabitoDTO } from "./habitos.service";

export interface HabitoVencidoDTO {
  readonly id: string;
  readonly nombre: string;
  readonly icono: string;
  readonly color: string;
  readonly diasCumplidos: number;
  readonly diasDelMes: number;
}

export interface EstadoCierreMesDTO {
  readonly pendiente: boolean;
  readonly mesVencido: string;
  readonly mesNuevo: string;
  readonly habitosVencidos: readonly HabitoVencidoDTO[];
}

export type AccionHabitoVencido = "conservar" | "archivar";

export const obtenerEstadoCierreMes = (): Promise<EstadoCierreMesDTO> =>
  peticionAutenticada<EstadoCierreMesDTO>("cierre-mes");

export const resolverCierreMes = (
  decisiones: readonly { habitoId: string; accion: AccionHabitoVencido }[],
  nuevosObligatorios: readonly HabitoElegido[]
): Promise<HabitoDTO[]> =>
  peticionAutenticada<HabitoDTO[]>("cierre-mes", {
    metodo: "POST",
    body: { decisiones, nuevosObligatorios },
  });
