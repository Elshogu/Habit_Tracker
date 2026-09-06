import { peticionAutenticada } from "@/interceptors";

export interface EmblemaDTO {
  readonly codigo: string;
  readonly habitoId: string;
  readonly obtenidoEn: string;
}

export interface PerfilDTO {
  readonly usuarioId: string;
  readonly nombre: string;
  readonly correo: string;
  readonly fotoUrl: string;
  readonly requiereOnboarding: boolean;
  readonly cierreMesPendiente: boolean;
  readonly mesObligatoriosVigente: string;
  readonly emblemas: readonly EmblemaDTO[];
}

export const obtenerPerfil = (): Promise<PerfilDTO> =>
  peticionAutenticada<PerfilDTO>("perfil");

export const actualizarPerfil = (
  nombre: string,
  fotoUrl: string
): Promise<{ nombre: string; fotoUrl: string }> =>
  peticionAutenticada<{ nombre: string; fotoUrl: string }>("perfil", {
    metodo: "PATCH",
    body: { nombre, fotoUrl },
  });

export const eliminarCuenta = (): Promise<{ eliminada: boolean }> =>
  peticionAutenticada<{ eliminada: boolean }>("perfil", { metodo: "DELETE" });
