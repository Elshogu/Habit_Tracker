export interface Amigo {
  readonly amistadId: string;
  readonly usuarioId: string;
  readonly nombre: string;
  readonly fotoUrl: string;
  readonly mejorRacha: number;
  readonly habitosVisibles: number;
  readonly amigosDesde: string;
}

export interface HabitoDeAmigo {
  readonly habitoId: string;
  readonly nombre: string;
  readonly icono: string;
  readonly color: string;
  readonly rachaActual: number;
  readonly mejorRacha: number;
  readonly diasCumplidos: number;
}

export interface DetalleAmigo {
  readonly amistadId: string;
  readonly usuarioId: string;
  readonly nombre: string;
  readonly fotoUrl: string;
  readonly amigosDesde: string;
  readonly mejorRacha: number;
  readonly diasCumplidos: number;
  readonly habitos: readonly HabitoDeAmigo[];
}

export interface SolicitudAmistad {
  readonly solicitudId: string;
  readonly usuarioId: string;
  readonly nombre: string;
  readonly fotoUrl: string;
  readonly recibidaEn: string;
}

export interface Amistades {
  readonly amigos: readonly Amigo[];
  readonly solicitudes: readonly SolicitudAmistad[];
}

export type TipoToque = "animo" | "felicitacion";

export interface Toque {
  readonly toqueId: string;
  readonly deUsuarioId: string;
  readonly nombre: string;
  readonly fotoUrl: string;
  readonly tipo: TipoToque;
  readonly creadoEn: string;
  readonly visto: boolean;
}
