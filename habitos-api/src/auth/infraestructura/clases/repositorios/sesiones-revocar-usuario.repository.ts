import { MongoRepositorio } from "@/shared/infraestructura/clases/mongo/mongo-repositorio"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { SesionDocumento } from "@/shared/infraestructura/clases/dtos/documentos/sesion.documento"
import { Collection, ObjectId } from "mongodb"

export interface SesionesRevocarUsuarioInput{
	readonly usuarioId : string
}

// Refresh token reutilizado: o respaldo viejo, o robo. En los dos casos se
// tiran todas las sesiones del usuario.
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
