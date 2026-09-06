const MESES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
] as const;

const dosDigitos = (valor: number): string => String(valor).padStart(2, "0");

// El dia se calcula en la zona del telefono, no en UTC: toISOString() haria que
// quien marca a las 23:50 en Mexico viera su palomita en el dia siguiente.
export const aDiaLocal = (momento: Date = new Date()): string =>
  `${momento.getFullYear()}-${dosDigitos(momento.getMonth() + 1)}-${dosDigitos(
    momento.getDate()
  )}`;

export const hoyLocal = (): string => aDiaLocal();

export const mesActualLocal = (): string => hoyLocal().slice(0, 7);

export const mesDe = (fecha: string): string => fecha.slice(0, 7);

export const diaDelMes = (fecha: string): number => Number(fecha.slice(8, 10));

export const armarFecha = (mes: string, dia: number): string =>
  `${mes}-${dosDigitos(dia)}`;

export const diasDelMes = (mes: string): number => {
  const [anio = 0, numeroMes = 1] = mes.split("-").map(Number);

  // Dia 0 del mes siguiente = ultimo dia de este mes.
  return new Date(anio, numeroMes, 0).getDate();
};

// Dia de la semana del primer dia del mes, 0 = domingo.
export const primerDiaSemana = (mes: string): number => {
  const [anio = 0, numeroMes = 1] = mes.split("-").map(Number);

  return new Date(anio, numeroMes - 1, 1).getDay();
};

export const nombreMes = (mes: string): string => {
  const [anio = 0, numeroMes = 1] = mes.split("-").map(Number);

  return `${MESES[numeroMes - 1] ?? ""} ${anio}`;
};

export const desplazarMes = (mes: string, meses: number): string => {
  const [anio = 0, numeroMes = 1] = mes.split("-").map(Number);
  const desplazado = new Date(anio, numeroMes - 1 + meses, 1);

  return `${desplazado.getFullYear()}-${dosDigitos(desplazado.getMonth() + 1)}`;
};

export const esFutura = (fecha: string): boolean => fecha > hoyLocal();

export const esHoy = (fecha: string): boolean => fecha === hoyLocal();

// 0 = domingo, como getUTCDay. La fecha ya viene como dia de calendario, asi
// que se interpreta en UTC para no correrla una casilla por zona horaria.
export const diaDeLaSemana = (fecha: string): number => {
  const [anio, mes, dia] = fecha.split("-").map(Number);

  return new Date(Date.UTC(anio ?? 0, (mes ?? 1) - 1, dia ?? 1)).getUTCDay();
};
