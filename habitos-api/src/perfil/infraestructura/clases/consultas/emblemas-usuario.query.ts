import { MongoConsulta } from "@/shared/infraestructura/clases/mongo/mongo-consulta"
import { EmblemaDocumento } from "@/shared/infraestructura/clases/dtos/documentos/emblema.documento"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { Collection, ObjectId } from "mongodb"

export class EmblemasUsuarioQuery extends MongoConsulta<
	string,
	EmblemaDocumento[],
	EmblemaDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.EMBLEMAS
	}

	protected async Consultar(
		coleccion : Collection<EmblemaDocumento>,
		usuarioId : string
	) : Promise<EmblemaDocumento[]>{
		if(!ObjectId.isValid(usuarioId)){ return [] }

		return await coleccion
			.find({ usuarioId : new ObjectId(usuarioId) })
			.sort({ obtenidoEn : -1 })
			.toArray()
	}
}
