import { peticionAutenticada } from "@/interceptors";

export interface AmigoDTO {
  readonly amistadId: string;
  readonly usuarioId: string;
  readonly nombre: string;
  readonly fotoUrl: string;
  readonly mejorRacha: number;
  readonly habitosVisibles: number;
  readonly amigosDesde: string;
}

export interface SolicitudDTO {
  readonly solicitudId: string;
  readonly usuarioId: string;
  readonly nombre: string;
  readonly fotoUrl: string;
  readonly recibidaEn: string;
}

export interface AmigosDTO {
  readonly amigos: readonly AmigoDTO[];
  readonly solicitudes: readonly SolicitudDTO[];
}

export const obtenerAmigos = (): Promise<AmigosDTO> =>
  peticionAutenticada<AmigosDTO>("amigos");

export const obtenerSolicitudesPendientes = (): Promise<{ total: number }> =>
  peticionAutenticada<{ total: number }>("amigos/pendientes");

export const obtenerCodigoAmigo = (): Promise<{ codigo: string }> =>
  peticionAutenticada<{ codigo: string }>("amigos/codigo");

export const enviarSolicitud = (
  codigo: string
): Promise<{ solicitudId: string; nombre: string }> =>
  peticionAutenticada<{ solicitudId: string; nombre: string }>(
    "amigos/solicitudes",
    { metodo: "POST", body: { codigo } }
  );

export const responderSolicitud = (
  solicitudId: string,
  aceptar: boolean
): Promise<{ aceptada: boolean }> =>
  peticionAutenticada<{ aceptada: boolean }>(
    `amigos/solicitudes/${solicitudId}`,
    { metodo: "POST", body: { aceptar } }
  );

export const eliminarAmigo = (
  amistadId: string
): Promise<{ eliminado: boolean }> =>
  peticionAutenticada<{ eliminado: boolean }>(`amigos/${amistadId}`, {
    metodo: "DELETE",
  });
