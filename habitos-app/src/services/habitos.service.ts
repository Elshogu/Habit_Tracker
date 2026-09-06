import { peticionAutenticada } from "@/interceptors";
import type { Frecuencia, HabitoElegido } from "@/models";

export interface HabitoDTO {
  readonly id: string;
  readonly nombre: string;
  readonly icono: string;
  readonly color: string;
  readonly tipo: string;
  readonly mesAsignado: string | null;
  readonly orden: number;
  readonly privado: boolean;
  readonly recordatorio: string | null;
  readonly frecuencia?: Frecuencia;
}

export interface CatalogoDTO {
  readonly iconos: readonly string[];
  readonly colores: readonly string[];
  readonly limiteActivos: number;
  readonly obligatoriosPorMes: number;
}

export const obtenerCatalogo = (): Promise<CatalogoDTO> =>
  peticionAutenticada<CatalogoDTO>("habitos/catalogo");

export const obtenerHabitos = (): Promise<HabitoDTO[]> =>
  peticionAutenticada<HabitoDTO[]>("habitos");

export const enviarOnboarding = (
  obligatorios: readonly HabitoElegido[],
  opcionales: readonly HabitoElegido[]
): Promise<HabitoDTO[]> =>
  peticionAutenticada<HabitoDTO[]>("habitos/onboarding", {
    metodo: "POST",
    body: { obligatorios, opcionales },
  });

export const crearHabito = (habito: HabitoElegido): Promise<HabitoDTO> =>
  peticionAutenticada<HabitoDTO>("habitos", { metodo: "POST", body: habito });

export const actualizarHabito = (
  habitoId: string,
  habito: HabitoElegido
): Promise<HabitoDTO> =>
  peticionAutenticada<HabitoDTO>(`habitos/${habitoId}`, {
    metodo: "PATCH",
    body: habito,
  });

export const obtenerHabitosArchivados = (): Promise<HabitoDTO[]> =>
  peticionAutenticada<HabitoDTO[]>("habitos/archivados");

export const restaurarHabito = (habitoId: string): Promise<HabitoDTO> =>
  peticionAutenticada<HabitoDTO>(`habitos/${habitoId}/restaurar`, {
    metodo: "POST",
  });

export const archivarHabito = (habitoId: string): Promise<unknown> =>
  peticionAutenticada<unknown>(`habitos/${habitoId}/archivar`, {
    metodo: "POST",
  });
