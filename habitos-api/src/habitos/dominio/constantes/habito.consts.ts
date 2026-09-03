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
 * Catálogo de iconos. El servidor guarda la clave; la app decide qué SVG le
 * corresponde. Así se puede rediseñar el icono sin migrar datos.
*/
export const ICONOS_HABITO = [
	"agua",
	"libro",
	"pesa",
	"luna",
	"correr",
	"meditar",
	"manzana",
	"escribir",
	"guitarra",
	"planta",
	"codigo",
	"caracol"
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
