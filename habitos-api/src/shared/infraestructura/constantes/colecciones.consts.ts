/**
 * Nombres de las colecciones de Mongo en un solo lugar: escribirlos a mano en
 * cada repositorio es la forma más fácil de crear una colección fantasma por
 * una letra de diferencia.
*/
export const COLECCIONES = {
	USUARIOS : "usuarios",
	HABITOS : "habitos",
	REGISTROS : "registros",
	EMBLEMAS : "emblemas",
	SESIONES : "sesiones"
} as const
