/**
 * Paleta ámbar / miel. Fondo tostado, nunca blanco: el blanco puro se lee como
 * formulario y este tracker se abre todos los días.
 *
 * Los colores de hábito se guardan en el backend por clave ("ambar",
 * "terracota"...), no por hexadecimal, para poder retocar el tono sin migrar
 * datos.
*/
export const habitColors = {
  ambar: "#E89B3C",
  terracota: "#CE6A47",
  salvia: "#7FA86B",
  ciruela: "#9B5A6B",
  miel: "#D9A441",
  oliva: "#8A8F4A",
} as const;

export type HabitColorKey = keyof typeof habitColors;

export const theme = {
  colors: {
    background: "#F5E6D3",
    surface: "#FFF8F0",
    surfaceAlt: "#EFDCC6",
    text: "#3D2B1F",
    textMuted: "#8A7360",
    accent: "#E89B3C",
    accentDark: "#C97B22",
    success: "#6A994E",
    danger: "#BC4749",
    // Cuadrito sin marcar: se distingue del fondo sin gritar.
    empty: "#E7D5BF",
    border: "#DDC5A9",
    shell: "#B5651D",
    overlay: "rgba(61, 43, 31, 0.45)",
    habit: habitColors,
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 36,
  },
  radius: {
    sm: 8,
    md: 14,
    lg: 22,
    pill: 999,
  },
  typography: {
    display: "Fraunces",
    displayBold: "FrauncesBold",
    body: "DMSans",
    bodyMedium: "DMSansMedium",
    bodyBold: "DMSansBold",
  },
} as const;

export type AppTheme = typeof theme;
