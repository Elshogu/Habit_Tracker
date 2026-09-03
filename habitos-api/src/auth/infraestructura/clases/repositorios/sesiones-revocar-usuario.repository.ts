import { MongoRepositorio } from "@/shared/infraestructura/clases/mongo/mongo-repositorio"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { SesionDocumento } from "@/shared/infraestructura/clases/dtos/documentos/sesion.documento"
import { Collection, ObjectId } from "mongodb"

export interface SesionesRevocarUsuarioInput{
	readonly usuarioId : string
}

/**
 * Se dispara cuando se detecta un refresh token reutilizado: o el usuario
 * restauró un respaldo viejo, o alguien le robó el token. En los dos casos lo
 * correcto es tirar todas sus sesiones y obligar a entrar con Google de nuevo.
*/
export class SesionesRevocarUsuarioRepository extends MongoRepositorio<
	SesionesRevocarUsuarioInput,
	void,
	SesionDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.SESIONES
	}

	protected async Operacion(
		coleccion : Collection<SesionDocumento>,
		input : SesionesRevocarUsuarioInput
	) : Promise<void>{
		await coleccion.updateMany(
			{ usuarioId : new ObjectId(input.usuarioId), revocada : false },
			{ $set : { revocada : true } }
		)
	}
}
