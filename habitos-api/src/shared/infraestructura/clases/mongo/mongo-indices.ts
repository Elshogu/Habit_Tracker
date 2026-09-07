import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { Db, ObjectId } from "mongodb"

// Parte del contrato de datos, no una optimización: el compuesto de `registros`
// es lo que hace idempotente el upsert, `usuarios.googleSub` impide cuentas
// duplicadas y el TTL de `sesiones` limpia los refresh vencidos solo.
export const CrearIndices = async (db : Db) : Promise<void> => {
	await db.collection(COLECCIONES.USUARIOS).createIndexes([
		{ key : { googleSub : 1 }, name : "usuarios_googleSub_unico", unique : true },
		{ key : { correo : 1 }, name : "usuarios_correo_unico", unique : true },
		{
			key : { codigoAmigo : 1 },
			name : "usuarios_codigo_amigo_unico",
			unique : true,
			sparse : true
		}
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

	// El único vivía sobre el arreglo participantes, que Mongo indexa como
	// multikey: exigía que cada usuario estuviera en una sola amistad y el
	// segundo amigo fallaba con E11000. Se cambia por uno sobre el par escalar.
	await db.collection(COLECCIONES.AMISTADES)
		.dropIndex("amistades_participantes_unico")
		.catch(() => undefined)

	// Las filas creadas antes del cambio no traen `par`. Se rellena aquí, antes
	// de crear el único, o esas filas chocarían todas contra el mismo null.
	const sinPar = await db.collection(COLECCIONES.AMISTADES)
		.find({ par : { $exists : false } })
		.toArray()

	for(const amistad of sinPar){
		await db.collection(COLECCIONES.AMISTADES).updateOne(
			{ _id : amistad._id },
			{
				$set : {
					par : (amistad.participantes as ObjectId[])
						.map(id => id.toHexString())
						.sort((uno, otro) => uno.localeCompare(otro))
						.join("|")
				}
			}
		)
	}

	await db.collection(COLECCIONES.AMISTADES).createIndexes([
		{ key : { par : 1 }, name : "amistades_par_unico", unique : true },
		{ key : { participantes : 1, estado : 1 }, name : "amistades_participantes_estado" },
		{ key : { destinatarioId : 1, estado : 1 }, name : "amistades_destinatario_estado" }
	])

	// El único sobre (de, para, dia) es lo que impide el segundo toque del día:
	// la regla vive en la base, no sólo en el caso de uso, así que dos
	// peticiones a la vez no pueden colarse las dos.
	await db.collection(COLECCIONES.TOQUES).createIndexes([
		{
			key : { deUsuarioId : 1, paraUsuarioId : 1, dia : 1 },
			name : "toques_de_para_dia_unico",
			unique : true
		},
		{ key : { paraUsuarioId : 1, vistoEn : 1 }, name : "toques_destinatario_visto" },
		{ key : { paraUsuarioId : 1, creadoEn : -1 }, name : "toques_destinatario_fecha" }
	])

	await db.collection(COLECCIONES.SESIONES).createIndexes([
		{ key : { refreshTokenHash : 1 }, name : "sesiones_refresh_unico", unique : true },
		{ key : { refreshTokenHashPrevio : 1 }, name : "sesiones_refresh_previo" },
		{ key : { usuarioId : 1 }, name : "sesiones_usuario" },
		{ key : { expiraEn : 1 }, name : "sesiones_ttl", expireAfterSeconds : 0 }
	])
}
