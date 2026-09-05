import { MongoRepositorio } from "@/shared/infraestructura/clases/mongo/mongo-repositorio"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { HabitoDocumento } from "@/shared/infraestructura/clases/dtos/documentos/habito.documento"
import { Collection, ObjectId } from "mongodb"

export interface HabitoActualizarInput{
	readonly habitoId : string
	readonly usuarioId : string
	readonly nombre : string
	readonly icono : string
	readonly color : string
	readonly privado : boolean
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
				$set : {
					nombre : input.nombre.trim(),
					icono : input.icono,
					color : input.color,
					privado : input.privado
				}
			},
			{ returnDocument : "after" }
		)
	}
}
