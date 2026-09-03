import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { Db } from "mongodb"

/**
 * Los índices son parte del contrato de datos, no una optimización opcional:
 *
 * - `registros` lleva un único compuesto (usuarioId, habitoId, fecha). Es lo
 *   que impide que un doble toque cree dos marcas del mismo día y lo que hace
 *   que el upsert sea idempotente.
 * - `usuarios.googleSub` único evita dos cuentas para la misma identidad de
 *   Google si dos peticiones de login llegan a la vez.
 * - `sesiones.expiraEn` es un índice TTL: Mongo borra solo los refresh tokens
 *   vencidos, así que la colección no crece para siempre.
 *
 * createIndex es idempotente: correrlo en cada arranque no cuesta nada.
*/
export const CrearIndices = async (db : Db) : Promise<void> => {
	await db.collection(COLECCIONES.USUARIOS).createIndexes([
		{ key : { googleSub : 1 }, name : "usuarios_googleSub_unico", unique : true },
		{ key : { correo : 1 }, name : "usuarios_correo_unico", unique : true }
	])

	await db.collection(COLECCIONES.HABITOS).createIndexes([
		{ key : { usuarioId : 1, estado : 1, orden : 1 }, name : "habitos_usuario_estado" },
		{ key : { usuarioId : 1, tipo : 1, mesAsignado : 1 }, name : "habitos_usuario_tipo_mes" }
	])

	await db.collection(COLECCIONES.REGISTROS).createIndexes([
		{
			key : { usuarioId : 1, habitoId : 1, fecha : 1 },
			name : "registros_usuario_habito_fecha_unico",
			unique : true
		},
		{ key : { usuarioId : 1, fecha : 1 }, name : "registros_usuario_fecha" }
	])

	await db.collection(COLECCIONES.EMBLEMAS).createIndexes([
		{
			key : { usuarioId : 1, codigo : 1, habitoId : 1 },
			name : "emblemas_usuario_codigo_habito_unico",
			unique : true
		}
	])

	await db.collection(COLECCIONES.SESIONES).createIndexes([
		{ key : { refreshTokenHash : 1 }, name : "sesiones_refresh_unico", unique : true },
		{ key : { refreshTokenHashPrevio : 1 }, name : "sesiones_refresh_previo" },
		{ key : { usuarioId : 1 }, name : "sesiones_usuario" },
		{ key : { expiraEn : 1 }, name : "sesiones_ttl", expireAfterSeconds : 0 }
	])
}
