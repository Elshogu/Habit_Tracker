import Svg, { Circle, Path } from "react-native-svg";

import { habitColors, theme, type HabitColorKey } from "@/styled-components";

/**
 * Iconos propios, trazados a mano en un viewBox de 24.
 *
 * Son de linea y con las mismas terminaciones redondeadas que la espiral, para
 * que todo el producto parezca dibujado por la misma mano en vez de tomado de
 * tres paquetes distintos.
 */
const TRAZOS: Readonly<Record<string, readonly string[]>> = {
  agua: ["M12 3C12 3 5 11 5 15a7 7 0 0 0 14 0C19 11 12 3 12 3Z"],
  libro: [
    "M4 5h5a3 3 0 0 1 3 3v11a3 3 0 0 0-3-2H4Z",
    "M20 5h-5a3 3 0 0 0-3 3v11a3 3 0 0 1 3-2h5Z",
  ],
  pesa: ["M3 9v6", "M6.5 6.5v11", "M17.5 6.5v11", "M21 9v6", "M6.5 12h11"],
  luna: ["M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"],
  correr: [
    "M7.5 20.5l2.5-5.5 3.5 2 1 4",
    "M10 15l-1.5-5 4.5-2.5 3 3.5 3.5 1",
    "M5 11.5l3.5-1.5",
  ],
  meditar: [
    "M12 10c-2.2 0-3.5 1.6-3.5 3.5L5 17l3.5 1.5L12 16l3.5 2.5L19 17l-3.5-3.5C15.5 11.6 14.2 10 12 10Z",
  ],
  manzana: [
    "M12 8.5c-1.2-2.2-4.4-3.2-6.2-1S4.7 15 8 18c2 1.8 3 1 4 1s2 .8 4-1c3.3-3 3.9-8.3 2.2-10.5s-5-1.2-6.2 1Z",
    "M12 8.5V5.5C12 4.4 12.9 3.5 14 3.5",
  ],
  escribir: ["M4 20l1.2-4.2L15.5 5.5l3 3L8.2 18.8 4 20Z", "M14 7l3 3"],
  guitarra: ["M14.5 3.5l6 6", "M16 8l-4.5 6.5a3.5 3.5 0 1 1-2-2L16 8Z"],
  planta: [
    "M12 21v-8.5",
    "M12 12.5C12 8.6 9.1 6 5.5 6c0 3.9 2.6 6.5 6.5 6.5Z",
    "M12 12.5C12 8.6 14.9 6 18.5 6c0 3.9-2.6 6.5-6.5 6.5Z",
  ],
  codigo: ["M9 8l-5 4 5 4", "M15 8l5 4-5 4"],
  caracol: [
    "M3 18.5h8.5",
    "M7.5 18.5a6.5 6.5 0 1 1 6.5-6.5 4 4 0 1 1-4 4 2 2 0 1 1 2-2",
    "M14.5 5.5l2-2",
  ],
};

const CIRCULOS: Readonly<Record<string, readonly [number, number, number][]>> = {
  correr: [[13.5, 5, 1.7]],
  meditar: [[12, 6, 1.9]],
};

export interface IconoHabitoProps {
  readonly nombre: string;
  readonly color?: string;
  readonly tamano?: number;
}

export const colorDeHabito = (clave: string): string =>
  habitColors[clave as HabitColorKey] ?? theme.colors.accent;

export const IconoHabito = ({
  nombre,
  color = theme.colors.text,
  tamano = 24,
}: IconoHabitoProps) => {
  const trazos = TRAZOS[nombre] ?? TRAZOS.caracol ?? [];
  const circulos = CIRCULOS[nombre] ?? [];

  return (
    <Svg width={tamano} height={tamano} viewBox="0 0 24 24" fill="none">
      {trazos.map((d) => (
        <Path
          key={d}
          d={d}
          stroke={color}
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
      {circulos.map(([cx, cy, r]) => (
        <Circle
          key={`${cx}-${cy}`}
          cx={cx}
          cy={cy}
          r={r}
          stroke={color}
          strokeWidth={1.7}
        />
      ))}
    </Svg>
  );
};
