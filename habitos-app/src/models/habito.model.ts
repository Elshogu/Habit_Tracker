export type TipoHabito = "obligatorio" | "opcional";

export interface Habito {
  readonly id: string;
  readonly nombre: string;
  readonly icono: string;
  readonly color: string;
  readonly tipo: TipoHabito;
  readonly mesAsignado: string | null;
  readonly orden: number;
  readonly privado: boolean;
}

export interface HabitoElegido {
  readonly nombre: string;
  readonly icono: string;
  readonly color: string;
  readonly privado?: boolean;
}

export interface Catalogo {
  readonly iconos: readonly string[];
  readonly colores: readonly string[];
  readonly limiteActivos: number;
  readonly obligatoriosPorMes: number;
}
