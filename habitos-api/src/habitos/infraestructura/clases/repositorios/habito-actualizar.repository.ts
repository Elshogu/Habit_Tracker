import { MongoRepositorio } from "@/shared/infraestructura/clases/mongo/mongo-repositorio"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { HabitoDocumento } from "@/shared/infraestructura/clases/dtos/documentos/habito.documento"
import { Frecuencia } from "@/src/habitos/dominio/clases/frecuencia-habito"
import { Collection, ObjectId } from "mongodb"

export interface HabitoActualizarInput{
	readonly habitoId : string
	readonly usuarioId : string
	readonly nombre : string
	readonly icono : string
	readonly color : string
	/** undefined = no tocar la bandera. */
	readonly privado : boolean | undefined
	/** undefined = no tocar. null = quitar el recordatorio. */
	readonly recordatorio : string | null | undefined
	/** undefined = no tocar la frecuencia. */
	readonly frecuencia : Frecuencia | undefined
}

export class HabitoActualizarRepository extends MongoRepositorio<
	HabitoActualizarInput,
	HabitoDocumento | null,
	HabitoDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.HABITOS
	}

	protected async Operacion(
		coleccion : Collection<HabitoDocumento>,
		input : HabitoActualizarInput
	) : Promise<HabitoDocumento | null>{
		return await coleccion.findOneAndUpdate(
			{
				_id : new ObjectId(input.habitoId),
				usuarioId : new ObjectId(input.usuarioId)
			},
			{
				// Un PATCH sin `privado` no debe volver publico un habito
				// privado: la bandera solo se escribe si el cliente la mando.
				$set : {
					nombre : input.nombre.trim(),
					icono : input.icono,
					color : input.color,
					...(input.privado === undefined ? {} : { privado : input.privado }),
					...(input.recordatorio === undefined
						? {}
						: { recordatorio : input.recordatorio }),
					...(input.frecuencia === undefined
						? {}
						: { frecuencia : input.frecuencia })
				}
			},
			{ returnDocument : "after" }
		)
	}
}
