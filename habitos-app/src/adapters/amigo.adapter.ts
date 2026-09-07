import type { Amistades, DetalleAmigo, Toque } from "@/models";
import type { AmigosDTO, DetalleAmigoDTO, ToqueDTO } from "@/services";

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
export const detalleAmigoAdapter = (dto: DetalleAmigoDTO): DetalleAmigo => ({
  amistadId: dto.amistadId,
  usuarioId: dto.usuarioId,
  nombre: dto.nombre,
  fotoUrl: dto.fotoUrl,
  amigosDesde: dto.amigosDesde,
  mejorRacha: dto.mejorRacha,
  diasCumplidos: dto.diasCumplidos,
  habitos: dto.habitos.map((habito) => ({
    habitoId: habito.habitoId,
    nombre: habito.nombre,
    icono: habito.icono,
    color: habito.color,
    rachaActual: habito.rachaActual,
    mejorRacha: habito.mejorRacha,
    diasCumplidos: habito.diasCumplidos,
  })),
});

export const toquesAdapter = (dtos: readonly ToqueDTO[]): Toque[] =>
  dtos.map((dto) => ({
    toqueId: dto.toqueId,
    deUsuarioId: dto.deUsuarioId,
    nombre: dto.nombre,
    fotoUrl: dto.fotoUrl,
    tipo: dto.tipo,
    creadoEn: dto.creadoEn,
    visto: dto.visto,
  }));
