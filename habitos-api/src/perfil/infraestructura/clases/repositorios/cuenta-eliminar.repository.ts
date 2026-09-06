import { UsuarioDocumento } from "@/shared/infraestructura/clases/dtos/documentos/usuario.documento"
import { MongoRepositorio } from "@/shared/infraestructura/clases/mongo/mongo-repositorio"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { Collection, ObjectId } from "mongodb"

export interface CuentaEliminarResumen{
	readonly usuarioBorrado : boolean
	readonly habitos : number
	readonly registros : number
	readonly emblemas : number
	readonly sesiones : number
	readonly amistades : number
}

// Borra la cuenta y todo lo que cuelga de ella.
//
// Es el unico repositorio que toca varias colecciones. Partirlo en cinco
// dejaria la puerta abierta a media eliminacion si uno falla, y el usuario se
// quedaria con registros huerfanos apuntando a una cuenta que ya no existe.
//
// El usuario se borra al final: si algo revienta antes, la cuenta sigue en pie
// y se puede reintentar. Al reves quedarian datos sin dueno e irrecuperables.
export class CuentaEliminarRepository extends MongoRepositorio<
	string,
	CuentaEliminarResumen,
	UsuarioDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.USUARIOS
	}

	protected async Operacion(
		coleccion : Collection<UsuarioDocumento>,
		usuarioId : string
	) : Promise<CuentaEliminarResumen>{
		const vacio : CuentaEliminarResumen = {
			usuarioBorrado : false,
			habitos : 0,
			registros : 0,
			emblemas : 0,
			sesiones : 0,
			amistades : 0
		}

		if(!ObjectId.isValid(usuarioId)){ return vacio }

		const id = new ObjectId(usuarioId)

		const borrarPorUsuario = async (nombre : string) : Promise<number> => {
			const resultado = await this.db.collection(nombre).deleteMany({ usuarioId : id })

			return resultado.deletedCount
		}

		const habitos = await borrarPorUsuario(COLECCIONES.HABITOS)
		const registros = await borrarPorUsuario(COLECCIONES.REGISTROS)
		const emblemas = await borrarPorUsuario(COLECCIONES.EMBLEMAS)
		const sesiones = await borrarPorUsuario(COLECCIONES.SESIONES)

		// Las amistades no llevan usuarioId: el vinculo esta en participantes, y
		// hay que quitarlo tambien del lado del otro.
		const amistades = await this.db
			.collection(COLECCIONES.AMISTADES)
			.deleteMany({ participantes : id })

		const usuario = await coleccion.deleteOne({ _id : id })

		return {
			usuarioBorrado : usuario.deletedCount > 0,
			habitos,
			registros,
			emblemas,
			sesiones,
			amistades : amistades.deletedCount
		}
	}
}
