import type { EstadoDia, RegistrosMes, ResultadoMarcado } from "@/models";
import type { RegistrosMesDTO, ResultadoMarcadoDTO } from "@/services";

export const registrosMesAdapter = (dto: RegistrosMesDTO): RegistrosMes => ({
  habitoId: dto.habitoId,
  mes: dto.mes,
  diasDelMes: dto.diasDelMes,
  dias: dto.dias.map((dia) => ({ fecha: dia.fecha, cumplido: dia.cumplido })),
  rachaActual: dto.rachaActual,
  mejorRacha: dto.mejorRacha,
  diasGracia: dto.diasGracia ?? [],
  comodinDisponible: dto.comodinDisponible ?? false,
});

// De lista a mapa fecha -> estado, que es lo que la espiral necesita para
// pintar sin recorrer el arreglo 31 veces.
export const mapaEstadosAdapter = (
  registros: RegistrosMes
): ReadonlyMap<string, EstadoDia> =>
  new Map(
    registros.dias.map((dia) => [
      dia.fecha,
      dia.cumplido ? ("cumplido" as EstadoDia) : ("fallado" as EstadoDia),
    ])
  );

export const resultadoMarcadoAdapter = (
  dto: ResultadoMarcadoDTO
): ResultadoMarcado => ({
  fecha: dto.fecha,
  cumplido: dto.cumplido,
  rachaActual: dto.rachaActual,
  mejorRacha: dto.mejorRacha,
  emblemasNuevos: dto.emblemasNuevos,
  diasGracia: dto.diasGracia ?? [],
  comodinDisponible: dto.comodinDisponible ?? false,
});
