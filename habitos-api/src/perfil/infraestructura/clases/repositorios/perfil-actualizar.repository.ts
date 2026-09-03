import { MongoRepositorio } from "@/shared/infraestructura/clases/mongo/mongo-repositorio"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { UsuarioDocumento } from "@/shared/infraestructura/clases/dtos/documentos/usuario.documento"
import { Collection, ObjectId } from "mongodb"

export interface PerfilActualizarInput{
	readonly usuarioId : string
	readonly nombre : string
	readonly fotoUrl : string
}

export class PerfilActualizarRepository extends MongoRepositorio<
	PerfilActualizarInput,
	UsuarioDocumento | null,
	UsuarioDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.USUARIOS
	}

	protected async Operacion(
		coleccion : Collection<UsuarioDocumento>,
		input : PerfilActualizarInput
	) : Promise<UsuarioDocumento | null>{
		return await coleccion.findOneAndUpdate(
			{ _id : new ObjectId(input.usuarioId) },
			{
				$set : {
					nombre : input.nombre.trim(),
					fotoUrl : input.fotoUrl
				}
			},
			{ returnDocument : "after" }
		)
	}
}
