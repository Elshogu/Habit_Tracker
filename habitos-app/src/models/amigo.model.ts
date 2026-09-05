export interface Amigo {
  readonly amistadId: string;
  readonly usuarioId: string;
  readonly nombre: string;
  readonly fotoUrl: string;
  readonly mejorRacha: number;
  readonly habitosVisibles: number;
  readonly amigosDesde: string;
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
