import { MongoConsulta } from "@/shared/infraestructura/clases/mongo/mongo-consulta"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { HabitoDocumento } from "@/shared/infraestructura/clases/dtos/documentos/habito.documento"
import { Collection, ObjectId } from "mongodb"

export interface HabitoPorIdInput{
	readonly habitoId : string
	readonly usuarioId : string
}

/**
 * El usuarioId va en el filtro, no en una comprobación posterior: si el hábito
 * es de otra persona la consulta devuelve null y el caso de uso ni se entera de
 * que existe.
*/
export class HabitoPorIdQuery extends MongoConsulta<
	HabitoPorIdInput,
	HabitoDocumento | null,
	HabitoDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.HABITOS
	}

	protected async Consultar(
		coleccion : Collection<HabitoDocumento>,
		input : HabitoPorIdInput
	) : Promise<HabitoDocumento | null>{
		if(!ObjectId.isValid(input.habitoId)){ return null }

		return await coleccion.findOne({
			_id : new ObjectId(input.habitoId),
			usuarioId : new ObjectId(input.usuarioId)
		})
	}
}
