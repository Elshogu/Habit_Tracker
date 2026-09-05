import { AmistadDocumento } from "@/shared/infraestructura/clases/dtos/documentos/amistad.documento"
import { MongoRepositorio } from "@/shared/infraestructura/clases/mongo/mongo-repositorio"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { EstadoAmistad } from "@/src/amigos/dominio/enums/amistad.enums"
import { Collection, ObjectId } from "mongodb"

export interface AmistadAceptarInput{
	readonly amistadId : string
	readonly destinatarioId : string
}

// Sólo el destinatario acepta, y sólo si sigue pendiente: así el solicitante
// no puede aceptarse a sí mismo llamando al endpoint con su propio id.
export class AmistadAceptarRepository extends MongoRepositorio<
	AmistadAceptarInput,
	AmistadDocumento | null,
	AmistadDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.AMISTADES
	}

	protected async Operacion(
		coleccion : Collection<AmistadDocumento>,
		input : AmistadAceptarInput
	) : Promise<AmistadDocumento | null>{
		if(!ObjectId.isValid(input.amistadId)){ return null }

		return await coleccion.findOneAndUpdate(
			{
				_id : new ObjectId(input.amistadId),
				destinatarioId : new ObjectId(input.destinatarioId),
				estado : EstadoAmistad.PENDIENTE
			},
			{
				$set : {
					estado : EstadoAmistad.ACEPTADA,
					resueltaEn : new Date()
				}
			},
			{ returnDocument : "after" }
		)
	}
}
