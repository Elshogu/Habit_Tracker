/**
 * Emblemas por racha. La racha se cuenta en días consecutivos cumplidos del
 * mismo hábito; un día en rojo o sin marcar la corta.
 *
 * Los umbrales bajos existen a propósito: el primer emblema tiene que llegar
 * en la primera semana o la recompensa nunca engancha.
*/
export const EMBLEMAS_POR_RACHA = [
	{ codigo : "racha3", dias : 3 },
	{ codigo : "racha7", dias : 7 },
	{ codigo : "racha14", dias : 14 },
	{ codigo : "racha30", dias : 30 },
	{ codigo : "racha60", dias : 60 },
	{ codigo : "racha100", dias : 100 }
] as const

export const EMBLEMA_MES_PERFECTO = "mesPerfecto"

/**
 * Cuántos días hacia atrás se leen para calcular la racha. 140 cubre el
 * emblema más alto (100) con holgura y evita traer el histórico completo en
 * cada toque.
*/
export const DIAS_VENTANA_RACHA = 140
