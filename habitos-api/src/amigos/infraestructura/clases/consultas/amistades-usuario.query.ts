import { AmistadDocumento } from "@/shared/infraestructura/clases/dtos/documentos/amistad.documento"
import { MongoConsulta } from "@/shared/infraestructura/clases/mongo/mongo-consulta"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { EstadoAmistad } from "@/src/amigos/dominio/enums/amistad.enums"
import { Collection, ObjectId } from "mongodb"

export interface AmistadesUsuarioInput{
	readonly usuarioId : string
	readonly estado : EstadoAmistad
}

export class AmistadesUsuarioQuery extends MongoConsulta<
	AmistadesUsuarioInput,
	AmistadDocumento[],
	AmistadDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.AMISTADES
	}

	protected async Consultar(
		coleccion : Collection<AmistadDocumento>,
		input : AmistadesUsuarioInput
	) : Promise<AmistadDocumento[]>{
		if(!ObjectId.isValid(input.usuarioId)){ return [] }

		return await coleccion
			.find({
				participantes : new ObjectId(input.usuarioId),
				estado : input.estado
			})
			.sort({ creadaEn : -1 })
			.toArray()
	}
}
