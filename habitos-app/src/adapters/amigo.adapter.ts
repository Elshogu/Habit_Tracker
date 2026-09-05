import type { Amistades } from "@/models";
import type { AmigosDTO } from "@/services";

export const amistadesAdapter = (dto: AmigosDTO): Amistades => ({
  amigos: dto.amigos.map((amigo) => ({
    amistadId: amigo.amistadId,
    usuarioId: amigo.usuarioId,
    nombre: amigo.nombre,
    fotoUrl: amigo.fotoUrl,
    mejorRacha: amigo.mejorRacha,
    habitosVisibles: amigo.habitosVisibles,
    amigosDesde: amigo.amigosDesde,
  })),
  solicitudes: dto.solicitudes.map((solicitud) => ({
    solicitudId: solicitud.solicitudId,
    usuarioId: solicitud.usuarioId,
    nombre: solicitud.nombre,
    fotoUrl: solicitud.fotoUrl,
    recibidaEn: solicitud.recibidaEn,
  })),
});
