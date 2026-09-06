import { AmistadDocumento } from "@/shared/infraestructura/clases/dtos/documentos/amistad.documento"
import { MongoConsulta } from "@/shared/infraestructura/clases/mongo/mongo-consulta"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { EstadoAmistad } from "@/src/amigos/dominio/enums/amistad.enums"
import { Collection, ObjectId } from "mongodb"

// Solo el numero, para el globo del avatar. Listar amigos trae perfiles y
// recalcula rachas: demasiado para algo que se consulta al abrir la pantalla.
export class SolicitudesPendientesQuery extends MongoConsulta<
	string,
	number,
	AmistadDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.AMISTADES
	}

	protected async Consultar(
		coleccion : Collection<AmistadDocumento>,
		usuarioId : string
	) : Promise<number>{
		if(!ObjectId.isValid(usuarioId)){ return 0 }

		// Solo las recibidas: las que uno mandó no son un aviso para uno mismo.
		return await coleccion.countDocuments({
			destinatarioId : new ObjectId(usuarioId),
			estado : EstadoAmistad.PENDIENTE
		})
	}
}
