/**
 * Reglas del producto, no de la base de datos:
 *
 * - 2 obligatorios por mes: son el compromiso que el usuario renueva cada mes.
 * - 7 activos como tope: la espiral se navega con swipe y más de siete hábitos
 *   la vuelven una lista interminable.
*/
export const OBLIGATORIOS_POR_MES = 2
export const LIMITE_HABITOS_ACTIVOS = 7
export const LIMITE_OPCIONALES = LIMITE_HABITOS_ACTIVOS - OBLIGATORIOS_POR_MES

export const LONGITUD_MAXIMA_NOMBRE = 40

/**
 * Catálogo de iconos.
 *
 * Son hábitos comunes, del tipo que la gente se propone de verdad: tomar agua,
 * dormir, lavarse los dientes, guardar dinero. El servidor guarda la clave y la
 * app decide qué dibujo le corresponde, así se puede rediseñar un icono sin
 * migrar datos.
*/
export const ICONOS_HABITO = [
	"agua",
	"comida",
	"fruta",
	"pesa",
	"correr",
	"caminar",
	"bici",
	"dormir",
	"leer",
	"escribir",
	"estudiar",
	"meditar",
	"dientes",
	"medicina",
	"ahorro",
	"sinCelular"
] as const

export type IconoHabito = typeof ICONOS_HABITO[number]

/** Paleta cálida del tema. El hábito guarda la clave, no el hexadecimal. */
export const COLORES_HABITO = [
	"ambar",
	"terracota",
	"salvia",
	"ciruela",
	"miel",
	"oliva"
] as const

export type ColorHabito = typeof COLORES_HABITO[number]
