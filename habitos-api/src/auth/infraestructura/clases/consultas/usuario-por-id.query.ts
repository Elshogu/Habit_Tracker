import { MongoConsulta } from "@/shared/infraestructura/clases/mongo/mongo-consulta"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { UsuarioDocumento } from "@/shared/infraestructura/clases/dtos/documentos/usuario.documento"
import { Collection, ObjectId } from "mongodb"

export class UsuarioPorIdQuery extends MongoConsulta<
	string,
	UsuarioDocumento | null,
	UsuarioDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.USUARIOS
	}

	protected async Consultar(
		coleccion : Collection<UsuarioDocumento>,
		usuarioId : string
	) : Promise<UsuarioDocumento | null>{
		if(!ObjectId.isValid(usuarioId)){ return null }

		return await coleccion.findOne({ _id : new ObjectId(usuarioId) })
	}
}
