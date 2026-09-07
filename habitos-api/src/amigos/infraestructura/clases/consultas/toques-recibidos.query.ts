import { ToqueDocumento } from "@/shared/infraestructura/clases/dtos/documentos/toque.documento"
import { MongoConsulta } from "@/shared/infraestructura/clases/mongo/mongo-consulta"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { MAXIMO_TOQUES_LISTADOS } from "@/src/amigos/dominio/constantes/amigos.consts"
import { Collection, ObjectId } from "mongodb"

// Sólo los recibidos: los que uno manda no son un aviso para uno mismo, igual
// que en las solicitudes de amistad.
export class ToquesRecibidosQuery extends MongoConsulta<
	string,
	ToqueDocumento[],
	ToqueDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.TOQUES
	}

	protected async Consultar(
		coleccion : Collection<ToqueDocumento>,
		usuarioId : string
	) : Promise<ToqueDocumento[]>{
		if(!ObjectId.isValid(usuarioId)){ return [] }

		return await coleccion
			.find({ paraUsuarioId : new ObjectId(usuarioId) })
			.sort({ creadoEn : -1 })
			.limit(MAXIMO_TOQUES_LISTADOS)
			.toArray()
	}
}
