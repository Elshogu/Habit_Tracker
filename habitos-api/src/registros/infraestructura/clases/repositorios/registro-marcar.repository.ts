import { RegistroDocumento } from "@/shared/infraestructura/clases/dtos/documentos/registro.documento"
import { MongoRepositorio } from "@/shared/infraestructura/clases/mongo/mongo-repositorio"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { Collection, ObjectId } from "mongodb"

export interface RegistroMarcarInput{
	readonly usuarioId : string
	readonly habitoId : string
	readonly fecha : string
	readonly cumplido : boolean
}

/**
 * Upsert sobre (usuarioId, habitoId, fecha), que tiene índice único.
 *
 * Es idempotente por diseño: tocar dos veces el mismo cuadrito con el mismo
 * valor deja exactamente un documento, y cambiar de verde a rojo sólo
 * sobreescribe el campo. Así el reintento del teléfono tras perder señal no
 * duplica nada.
*/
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
