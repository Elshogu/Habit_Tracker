import { desplazarMes, diaDelMes, mesActualLocal, nombreMes } from "@/utilities";

export interface EstadoComodin {
  readonly gastado: boolean;
  /** Frase corta para el pie. Dice si queda o cuando vuelve. */
  readonly texto: string;
}

// Un comodin por habito y por mes. No hace falta preguntarselo al servidor:
// `diasGracia` del mes ya dice si se gasto y en que dia, porque el servidor lo
// recalcula en cada marca.
//
// En "N por semana" lo perdonado es la semana entera y la fecha que llega es su
// lunes; el texto se lee igual de bien en los dos casos.
export const estadoComodin = (
  diasGracia: ReadonlySet<string>,
  mes: string
): EstadoComodin => {
  const delMes = [...diasGracia].filter((fecha) => fecha.startsWith(`${mes}-`));
  const usado = delMes.sort()[0];

  if (!usado) {
    return {
      gastado: false,
      texto: "Te queda el comodin del mes: un fallo no te rompe la racha",
    };
  }

  // Un mes pasado ya no "vuelve": el de este mes es otro y esta intacto.
  if (mes < mesActualLocal()) {
    return {
      gastado: true,
      texto: `El comodin de ese mes salvo el dia ${diaDelMes(usado)}`,
    };
  }

  return {
    gastado: true,
    texto:
      `Tu comodin salvo el dia ${diaDelMes(usado)}. ` +
      `Vuelve en ${nombreMes(desplazarMes(mes, 1))}`,
  };
};
