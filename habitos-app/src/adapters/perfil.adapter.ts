import type { Perfil } from "@/models";
import type { PerfilDTO } from "@/services";

export const perfilAdapter = (dto: PerfilDTO): Perfil => ({
  usuarioId: dto.usuarioId,
  nombre: dto.nombre,
  correo: dto.correo,
  fotoUrl: dto.fotoUrl,
  requiereOnboarding: dto.requiereOnboarding,
  cierreMesPendiente: dto.cierreMesPendiente,
  mesObligatoriosVigente: dto.mesObligatoriosVigente,
  emblemas: dto.emblemas.map((emblema) => ({
    codigo: emblema.codigo,
    habitoId: emblema.habitoId,
    obtenidoEn: emblema.obtenidoEn,
  })),
});
