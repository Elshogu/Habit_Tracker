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

export interface HabitoAmigoDTO {
  readonly habitoId: string;
  readonly nombre: string;
  readonly icono: string;
  readonly color: string;
  readonly rachaActual: number;
  readonly mejorRacha: number;
  readonly diasCumplidos: number;
}

export interface DetalleAmigoDTO {
  readonly amistadId: string;
  readonly usuarioId: string;
  readonly nombre: string;
  readonly fotoUrl: string;
  readonly amigosDesde: string;
  readonly mejorRacha: number;
  readonly diasCumplidos: number;
  readonly habitos: readonly HabitoAmigoDTO[];
}

export interface AmigosDTO {
  readonly amigos: readonly AmigoDTO[];
  readonly solicitudes: readonly SolicitudDTO[];
}

export const obtenerAmigos = (): Promise<AmigosDTO> =>
  peticionAutenticada<AmigosDTO>("amigos");

export const obtenerDetalleAmigo = (amistadId: string): Promise<DetalleAmigoDTO> =>
  peticionAutenticada<DetalleAmigoDTO>(`amigos/${amistadId}`);

export type TipoToque = "animo" | "felicitacion";

export interface ToqueDTO {
  readonly toqueId: string;
  readonly deUsuarioId: string;
  readonly nombre: string;
  readonly fotoUrl: string;
  readonly tipo: TipoToque;
  readonly creadoEn: string;
  readonly visto: boolean;
}

export interface PendientesDTO {
  readonly total: number;
  // Puede faltar contra una API vieja: se lee con ?? 0 en el adaptador.
  readonly toques?: number;
}

export const obtenerSolicitudesPendientes = (): Promise<PendientesDTO> =>
  peticionAutenticada<PendientesDTO>("amigos/pendientes");

// Leerlos los marca como vistos en el servidor: abrir la lista es enterarse.
export const obtenerToques = (): Promise<{ toques: readonly ToqueDTO[] }> =>
  peticionAutenticada<{ toques: readonly ToqueDTO[] }>("amigos/toques");

export const enviarToque = (
  amistadId: string,
  tipo: TipoToque
): Promise<{ enviado: boolean; nombre: string }> =>
  peticionAutenticada<{ enviado: boolean; nombre: string }>(
    `amigos/${amistadId}/toques`,
    { metodo: "POST", body: { tipo } }
  );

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
