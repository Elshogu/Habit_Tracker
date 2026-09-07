// Paleta ámbar / miel. Fondo tostado, nunca blanco: el blanco puro se lee como
// formulario y este tracker se abre todos los días.
// Los colores de hábito se guardan por clave, no por hexadecimal, para retocar
// el tono sin migrar datos.
export const habitColors = {
  ambar: "#E89B3C",
  terracota: "#CE6A47",
  salvia: "#7FA86B",
  ciruela: "#9B5A6B",
  miel: "#D9A441",
  oliva: "#8A8F4A",
  durazno: "#E9A87C",
  lavanda: "#9080A8",
  jade: "#5E9080",
  rosa: "#C98B96",
  cielo: "#7C93A8",
  cacao: "#7A5340",
} as const;

export type HabitColorKey = keyof typeof habitColors;

// Los mismos doce tonos subidos de luz. Sobre fondo tostado el original tiene
// contraste de sobra; sobre fondo oscuro los apagados se hunden y dejan de
// distinguirse entre ellos.
export const habitColorsOscuro: Record<HabitColorKey, string> = {
  ambar: "#F2AC5A",
  terracota: "#E08765",
  salvia: "#9BC287",
  ciruela: "#BD7B8C",
  miel: "#E8BC63",
  oliva: "#A9AE68",
  durazno: "#F0BC97",
  lavanda: "#AC9CC4",
  jade: "#7CAD9C",
  rosa: "#DEA7B1",
  cielo: "#9AB0C4",
  cacao: "#A97A61",
};

export type ModoTema = "claro" | "oscuro";

// La forma se escribe una vez y la cumplen los dos temas. Si a uno le falta un
// color, no compila: no hay manera de dejar el oscuro a medias sin enterarse.
export interface AppTheme {
  modo: ModoTema;
  colors: {
    background: string;
    surface: string;
    surfaceAlt: string;
    text: string;
    textMuted: string;
    accent: string;
    accentDark: string;
    accentSoft: string;
    success: string;
    danger: string;
    empty: string;
    border: string;
    shell: string;
    privado: string;
    overlay: string;
    habit: Record<HabitColorKey, string>;
  };
  spacing: { xs: number; sm: number; md: number; lg: number; xl: number };
  radius: { sm: number; md: number; lg: number; pill: number };
  typography: {
    display: string;
    displayBold: string;
    body: string;
    bodyMedium: string;
    bodyBold: string;
  };
}

const escalas = {
  spacing: { xs: 4, sm: 8, md: 16, lg: 24, xl: 36 },
  radius: { sm: 8, md: 14, lg: 22, pill: 999 },
  typography: {
    display: "Fraunces",
    displayBold: "FrauncesBold",
    body: "DMSans",
    bodyMedium: "DMSansMedium",
    bodyBold: "DMSansBold",
  },
};

export const temaClaro: AppTheme = {
  modo: "claro",
  colors: {
    background: "#F5E6D3",
    surface: "#FFF8F0",
    surfaceAlt: "#EFDCC6",
    text: "#3D2B1F",
    textMuted: "#8A7360",
    accent: "#E89B3C",
    accentDark: "#C97B22",
    // Ámbar rebajado, para halos y fondos que no compiten con el texto.
    accentSoft: "#F7DDB8",
    success: "#6A994E",
    danger: "#BC4749",
    // Cuadrito sin marcar: se distingue del fondo sin gritar.
    empty: "#E7D5BF",
    border: "#DDC5A9",
    shell: "#B5651D",
    // Lila apagado para lo privado: se lee como "aparte" sin alarmar.
    privado: "#9080A8",
    overlay: "rgba(61, 43, 31, 0.45)",
    habit: habitColors,
  },
  ...escalas,
};

// Marrón muy oscuro en vez de negro: conserva la calidez de la paleta, y de
// noche el negro puro contra texto claro deslumbra.
export const temaOscuro: AppTheme = {
  modo: "oscuro",
  colors: {
    background: "#1C1611",
    surface: "#26201A",
    surfaceAlt: "#312921",
    text: "#F2E6D8",
    textMuted: "#A3907C",
    accent: "#F0A94E",
    accentDark: "#D08A32",
    accentSoft: "#3D3020",
    success: "#8CBB6E",
    danger: "#DB6C6E",
    empty: "#302820",
    border: "#40352C",
    shell: "#D07E33",
    privado: "#A594BC",
    // Más opaco que en claro: sobre fondo oscuro un velo tenue no se ve.
    overlay: "rgba(0, 0, 0, 0.6)",
    habit: habitColorsOscuro,
  },
  ...escalas,
};

// El claro sigue siendo el de partida: es el que se pinta antes de saber que
// prefiere el usuario y el que ve quien nunca toca el ajuste.
export const theme = temaClaro;
