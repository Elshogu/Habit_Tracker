// Los umbrales bajos son a propósito: el primer emblema tiene que llegar en la
// primera semana o la recompensa no engancha.
export const EMBLEMAS_POR_RACHA = [
	{ codigo : "racha3", dias : 3 },
	{ codigo : "racha7", dias : 7 },
	{ codigo : "racha14", dias : 14 },
	{ codigo : "racha30", dias : 30 },
	{ codigo : "racha60", dias : 60 },
	{ codigo : "racha100", dias : 100 }
] as const

export const EMBLEMA_MES_PERFECTO = "mesPerfecto"

// 140 cubre el emblema más alto (100) con holgura y evita traer el histórico
// completo en cada toque.
export const DIAS_VENTANA_RACHA = 140
