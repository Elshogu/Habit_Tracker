import { AmistadDocumento } from "@/shared/infraestructura/clases/dtos/documentos/amistad.documento"
import { MongoRepositorio } from "@/shared/infraestructura/clases/mongo/mongo-repositorio"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { ParAmistad } from "@/src/amigos/dominio/clases/par-amistad"
import { EstadoAmistad } from "@/src/amigos/dominio/enums/amistad.enums"
import { Collection, ObjectId } from "mongodb"

export interface AmistadCrearInput{
	readonly solicitanteId : string
	readonly destinatarioId : string
}

export class AmistadCrearRepository extends MongoRepositorio<
	AmistadCrearInput,
	AmistadDocumento,
	AmistadDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.AMISTADES
	}

	protected async Operacion(
		coleccion : Collection<AmistadDocumento>,
		input : AmistadCrearInput
	) : Promise<AmistadDocumento>{
		const solicitanteId = new ObjectId(input.solicitanteId)
		const destinatarioId = new ObjectId(input.destinatarioId)

		// Ordenado para que el par se vea igual en los dos sentidos.
		const participantes = [ solicitanteId, destinatarioId ].sort((uno, otro) =>
			uno.toHexString().localeCompare(otro.toHexString())
		)

		const documento : AmistadDocumento = {
			_id : new ObjectId(),
			par : ParAmistad.de(solicitanteId, destinatarioId),
			participantes,
			solicitanteId,
			destinatarioId,
			estado : EstadoAmistad.PENDIENTE,
			creadaEn : new Date(),
			resueltaEn : null
		}

		await coleccion.insertOne(documento)

		return documento
	}
}
