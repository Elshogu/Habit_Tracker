import { AmistadDocumento } from "@/shared/infraestructura/clases/dtos/documentos/amistad.documento"
import { MongoConsulta } from "@/shared/infraestructura/clases/mongo/mongo-consulta"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { EstadoAmistad } from "@/src/amigos/dominio/enums/amistad.enums"
import { Collection, ObjectId } from "mongodb"

export interface AmistadPropiaInput{
	readonly amistadId : string
	readonly usuarioId : string
}

// El permiso va dentro del filtro, no en quien llama: si el que pregunta no es
// participante de esa amistad aceptada, no hay documento que devolver y no hay
// forma de leer a un desconocido pasando un id ajeno.
export class AmistadPropiaQuery extends MongoConsulta<
	AmistadPropiaInput,
	AmistadDocumento | null,
	AmistadDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.AMISTADES
	}

	protected async Consultar(
		coleccion : Collection<AmistadDocumento>,
		input : AmistadPropiaInput
	) : Promise<AmistadDocumento | null>{
		if(!ObjectId.isValid(input.amistadId)){ return null }
		if(!ObjectId.isValid(input.usuarioId)){ return null }

		return await coleccion.findOne({
			_id : new ObjectId(input.amistadId),
			participantes : new ObjectId(input.usuarioId),
			estado : EstadoAmistad.ACEPTADA
		})
	}
}
