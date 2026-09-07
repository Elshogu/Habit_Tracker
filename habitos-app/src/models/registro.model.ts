// Un dia puede estar sin marcar, cumplido (verde), fallado (rojo) o salvado por
// el comodin del mes. "gracia" no sale de un registro: se compone al pintar,
// cruzando las marcas con los dias que el servidor dice que perdono.
export type EstadoDia = "vacio" | "cumplido" | "fallado" | "gracia";

export interface DiaMarcado {
  readonly fecha: string;
  readonly cumplido: boolean;
}

export interface RegistrosMes {
  readonly habitoId: string;
  readonly mes: string;
  readonly diasDelMes: number;
  readonly dias: readonly DiaMarcado[];
  readonly rachaActual: number;
  readonly mejorRacha: number;
  // Dias de este mes que el comodin salvo. En "N por semana" lo perdonado es la
  // semana entera y aqui llega su lunes.
  readonly diasGracia: readonly string[];
  /** El comodin de ese mes sigue sin gastar. */
  readonly comodinDisponible: boolean;
}

export interface ResultadoMarcado {
  readonly fecha: string;
  readonly cumplido: boolean;
  readonly rachaActual: number;
  readonly mejorRacha: number;
  readonly emblemasNuevos: readonly string[];
  readonly diasGracia: readonly string[];
  readonly comodinDisponible: boolean;
}
