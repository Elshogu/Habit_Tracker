import { AmistadDocumento } from "@/shared/infraestructura/clases/dtos/documentos/amistad.documento"
import { MongoRepositorio } from "@/shared/infraestructura/clases/mongo/mongo-repositorio"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { Collection, ObjectId } from "mongodb"

export interface AmistadEliminarInput{
	readonly amistadId : string
	readonly usuarioId : string
}

// Sirve para rechazar una solicitud y para borrar a un amigo: en los dos casos
// la fila desaparece. Cualquiera de los dos participantes puede hacerlo.
export class AmistadEliminarRepository extends MongoRepositorio<
	AmistadEliminarInput,
	boolean,
	AmistadDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.AMISTADES
	}

	protected async Operacion(
		coleccion : Collection<AmistadDocumento>,
		input : AmistadEliminarInput
	) : Promise<boolean>{
		if(!ObjectId.isValid(input.amistadId)){ return false }

		const resultado = await coleccion.deleteOne({
			_id : new ObjectId(input.amistadId),
			participantes : new ObjectId(input.usuarioId)
		})

		return resultado.deletedCount > 0
	}
}
