// Reglas del producto: 2 obligatorios es el compromiso mensual, y 7 activos es
// el tope porque la espiral se navega con swipe.
export const OBLIGATORIOS_POR_MES = 2
export const LIMITE_HABITOS_ACTIVOS = 7
export const LIMITE_OPCIONALES = LIMITE_HABITOS_ACTIVOS - OBLIGATORIOS_POR_MES

export const LONGITUD_MAXIMA_NOMBRE = 40

// El servidor guarda la clave y la app decide el dibujo, así se rediseña un
// icono sin migrar datos.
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

// El hábito guarda la clave, no el hexadecimal.
export const COLORES_HABITO = [
	"ambar",
	"terracota",
	"salvia",
	"ciruela",
	"miel",
	"oliva",
	"durazno",
	"lavanda",
	"jade",
	"rosa",
	"cielo",
	"cacao"
] as const

export type ColorHabito = typeof COLORES_HABITO[number]
