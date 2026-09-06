import { FRECUENCIA_DIARIA } from "@/models";
import type { Catalogo, Habito, TipoHabito } from "@/models";
import type { CatalogoDTO, HabitoDTO } from "@/services";

const aTipo = (valor: string): TipoHabito =>
  valor === "obligatorio" ? "obligatorio" : "opcional";

export const habitoAdapter = (dto: HabitoDTO): Habito => ({
  id: dto.id,
  nombre: dto.nombre,
  icono: dto.icono,
  color: dto.color,
  tipo: aTipo(dto.tipo),
  mesAsignado: dto.mesAsignado,
  orden: dto.orden,
  privado: dto.privado === true,
  recordatorio: dto.recordatorio ?? null,
  frecuencia: dto.frecuencia ?? FRECUENCIA_DIARIA,
});

// Los obligatorios van primero aunque el backend devuelva otro orden: en el
// carrusel tienen que aparecer al abrir la app.
export const habitoListaAdapter = (dtos: readonly HabitoDTO[]): Habito[] =>
  dtos
    .map(habitoAdapter)
    .sort((a, b) => {
      if (a.tipo !== b.tipo) {
        return a.tipo === "obligatorio" ? -1 : 1;
      }

      return a.orden - b.orden;
    });

export const catalogoAdapter = (dto: CatalogoDTO): Catalogo => ({
  iconos: dto.iconos,
  colores: dto.colores,
  limiteActivos: dto.limiteActivos,
  obligatoriosPorMes: dto.obligatoriosPorMes,
});
