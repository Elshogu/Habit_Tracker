import { useCallback } from "react";
import Svg, { Circle, Path } from "react-native-svg";
import { useTheme } from "styled-components/native";

import type { HabitColorKey } from "@/styled-components";

// Trazados a mano en un viewBox de 24, de linea y con las mismas terminaciones
// que la espiral. "planta" y "caracol" no estan en el catalogo del backend: los
// usan los emblemas del perfil.
const TRAZOS: Readonly<Record<string, readonly string[]>> = {
  agua: ["M12 3C12 3 5 11 5 15a7 7 0 0 0 14 0C19 11 12 3 12 3Z"],
  comida: [
    "M3.5 12.5h17a8.5 8.5 0 0 1-17 0Z",
    "M5.5 21h13",
    "M9.5 8.5c0-1.2 1.2-1.7 1.2-2.9S9.5 3.5 9.5 3.5",
    "M14 8.5c0-1.2 1.2-1.7 1.2-2.9S14 3.5 14 3.5",
  ],
  fruta: [
    "M12 8.5c-1.2-2.2-4.4-3.2-6.2-1S4.7 15 8 18c2 1.8 3 1 4 1s2 .8 4-1c3.3-3 3.9-8.3 2.2-10.5s-5-1.2-6.2 1Z",
    "M12 8.5V5.5C12 4.4 12.9 3.5 14 3.5",
  ],
  pesa: ["M2.5 10v4", "M6 7.5v9", "M18 7.5v9", "M21.5 10v4", "M6 12h12"],
  correr: [
    "M7.5 20.5l2.5-5.5 3.5 2 1 4",
    "M10 15l-1.5-5 4.5-2.5 3 3.5 3.5 1",
    "M5 11.5l3.5-1.5",
  ],
  caminar: [
    "M12 21l1-6-2.5-2.5 1-4.5 3 1.5 2 3",
    "M13 15l3 6",
    "M11.5 8.5L8 10",
  ],
  bici: [
    "M6.5 13.5l3.5-6h4.5l3 6",
    "M10 7.5h5",
    "M9.5 7.5l-1-2.5h2.5",
  ],
  dormir: ["M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"],
  leer: [
    "M4 5h5a3 3 0 0 1 3 3v11a3 3 0 0 0-3-2H4Z",
    "M20 5h-5a3 3 0 0 0-3 3v11a3 3 0 0 1 3-2h5Z",
  ],
  escribir: ["M4 20l1.2-4.2L15.5 5.5l3 3L8.2 18.8 4 20Z", "M14 7l3 3"],
  estudiar: [
    "M2 9.5l10-4 10 4-10 4-10-4Z",
    "M6.5 11.5v4.8c0 1.6 2.6 2.9 5.5 2.9s5.5-1.3 5.5-2.9v-4.8",
  ],
  meditar: [
    "M12 10c-2.2 0-3.5 1.6-3.5 3.5L5 17l3.5 1.5L12 16l3.5 2.5L19 17l-3.5-3.5C15.5 11.6 14.2 10 12 10Z",
  ],
  dientes: [
    "M4.5 19.5l6.5-6.5",
    "M11 13l4.5-4.5a3 3 0 0 1 4.2 4.2L15.2 17.2 11 13Z",
    "M13.5 10.5l4.2 4.2",
  ],
  medicina: [
    "M6.4 17.6a5 5 0 0 1 0-7.1l4.1-4.1a5 5 0 0 1 7.1 7.1l-4.1 4.1a5 5 0 0 1-7.1 0Z",
    "M9.4 8.6l6.1 6.1",
  ],
  ahorro: [
    "M5 7.5c0-1.7 3.1-3 7-3s7 1.3 7 3-3.1 3-7 3-7-1.3-7-3Z",
    "M5 7.5v4c0 1.7 3.1 3 7 3s7-1.3 7-3v-4",
    "M5 11.5v4.5c0 1.7 3.1 3 7 3s7-1.3 7-3v-4.5",
  ],
  sinCelular: [
    "M8 3.5h8a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5H8a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 8 3.5Z",
    "M10.5 17.5h3",
    "M4 20.5L20 3.5",
  ],
  planta: [
    "M12 21v-8.5",
    "M12 12.5C12 8.6 9.1 6 5.5 6c0 3.9 2.6 6.5 6.5 6.5Z",
    "M12 12.5C12 8.6 14.9 6 18.5 6c0 3.9-2.6 6.5-6.5 6.5Z",
  ],
  caracol: [
    "M3 18.5h8.5",
    "M7.5 18.5a6.5 6.5 0 1 1 6.5-6.5 4 4 0 1 1-4 4 2 2 0 1 1 2-2",
    "M14.5 5.5l2-2",
  ],
};

const CIRCULOS: Readonly<Record<string, readonly [number, number, number][]>> = {
  correr: [[13.5, 5, 1.7]],
  caminar: [[13, 4.8, 1.7]],
  meditar: [[12, 6, 1.9]],
  bici: [
    [5.5, 17, 3.6],
    [18.5, 17, 3.6],
  ],
};

export interface IconoHabitoProps {
  readonly nombre: string;
  readonly color?: string;
  readonly tamano?: number;
}

// La paleta de habitos cambia con el tema: los tonos apagados que funcionan
// sobre fondo tostado se hunden sobre fondo oscuro. Por eso es un hook y no
// una funcion suelta, que se quedaria clavada en los colores del claro.
export const useColorDeHabito = (): ((clave: string) => string) => {
  const { colors } = useTheme();

  return useCallback(
    (clave: string): string => colors.habit[clave as HabitColorKey] ?? colors.accent,
    [colors]
  );
};

export const IconoHabito = ({ nombre, color, tamano = 24 }: IconoHabitoProps) => {
  const { colors } = useTheme();
  const tono = color ?? colors.text;
  const trazos = TRAZOS[nombre] ?? TRAZOS.caracol ?? [];
  const circulos = CIRCULOS[nombre] ?? [];

  return (
    <Svg width={tamano} height={tamano} viewBox="0 0 24 24" fill="none">
      {trazos.map((d) => (
        <Path
          key={d}
          d={d}
          stroke={tono}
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
          stroke={tono}
          strokeWidth={1.7}
        />
      ))}
    </Svg>
  );
};
