import { RegistroDocumento } from "@/shared/infraestructura/clases/dtos/documentos/registro.documento"
import { MongoRepositorio } from "@/shared/infraestructura/clases/mongo/mongo-repositorio"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { Collection, ObjectId } from "mongodb"

export interface RegistroMarcarInput{
	readonly usuarioId : string
	readonly habitoId : string
	readonly fecha : string
	readonly cumplido : boolean
	readonly comodin : boolean
}

// Upsert sobre el índice único (usuarioId, habitoId, fecha). Idempotente: el
// reintento del teléfono tras perder señal no duplica nada.
export class RegistroMarcarRepository extends MongoRepositorio<
	RegistroMarcarInput,
	RegistroDocumento,
	RegistroDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.REGISTROS
	}

	protected async Operacion(
		coleccion : Collection<RegistroDocumento>,
		input : RegistroMarcarInput
	) : Promise<RegistroDocumento>{
		const resultado = await coleccion.findOneAndUpdate(
			{
				usuarioId : new ObjectId(input.usuarioId),
				habitoId : new ObjectId(input.habitoId),
				fecha : input.fecha
			},
			{
				$set : {
					cumplido : input.cumplido,
					// Siempre explícito: marcar en verde, o en rojo sin gastar el
					// comodín, tiene que borrar un perdón anterior de ese día.
					comodin : input.comodin,
					marcadoEn : new Date()
				},
				$setOnInsert : {
					_id : new ObjectId()
				}
			},
			{ upsert : true, returnDocument : "after" }
		)

		return resultado as RegistroDocumento
	}
}
