export interface EmblemaDefinicion {
  readonly codigo: string;
  readonly titulo: string;
  readonly descripcion: string;
  readonly icono: string;
}

/**
 * Catalogo de emblemas. El servidor solo guarda el codigo; el nombre y el
 * dibujo son cosa de la interfaz, asi se puede rebautizar un emblema sin
 * migrar nada.
 */
export const EMBLEMAS: readonly EmblemaDefinicion[] = [
  {
    codigo: "racha3",
    titulo: "Arranque",
    descripcion: "3 dias seguidos",
    icono: "planta",
  },
  {
    codigo: "racha7",
    titulo: "Semana",
    descripcion: "7 dias seguidos",
    icono: "caracol",
  },
  {
    codigo: "racha14",
    titulo: "Quincena",
    descripcion: "14 dias seguidos",
    icono: "luna",
  },
  {
    codigo: "racha30",
    titulo: "Mes entero",
    descripcion: "30 dias seguidos",
    icono: "manzana",
  },
  {
    codigo: "racha60",
    titulo: "Constancia",
    descripcion: "60 dias seguidos",
    icono: "pesa",
  },
  {
    codigo: "racha100",
    titulo: "Cien",
    descripcion: "100 dias seguidos",
    icono: "guitarra",
  },
  {
    codigo: "mesPerfecto",
    titulo: "Mes perfecto",
    descripcion: "Todo el mes en verde",
    icono: "libro",
  },
];

export const definicionDeEmblema = (
  codigo: string
): EmblemaDefinicion | undefined =>
  EMBLEMAS.find((emblema) => emblema.codigo === codigo);
