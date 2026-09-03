import { MongoRepositorio } from "@/shared/infraestructura/clases/mongo/mongo-repositorio"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { TipoHabito } from "@/src/habitos/dominio/enums/habito.enums"
import { HabitoDocumento } from "@/shared/infraestructura/clases/dtos/documentos/habito.documento"
import { Collection, ObjectId } from "mongodb"

export interface HabitoVolverOpcionalInput{
	readonly habitoId : string
	readonly usuarioId : string
}

/**
 * Al cerrar el mes, un obligatorio que el usuario decide conservar deja de
 * serlo y pasa a la lista de opcionales, con su historial intacto.
*/
export class HabitoVolverOpcionalRepository extends MongoRepositorio<
	HabitoVolverOpcionalInput,
	HabitoDocumento | null,
	HabitoDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.HABITOS
	}

	protected async Operacion(
		coleccion : Collection<HabitoDocumento>,
		input : HabitoVolverOpcionalInput
	) : Promise<HabitoDocumento | null>{
		return await coleccion.findOneAndUpdate(
			{
				_id : new ObjectId(input.habitoId),
				usuarioId : new ObjectId(input.usuarioId)
			},
			{
				$set : {
					tipo : TipoHabito.OPCIONAL,
					mesAsignado : null
				}
			},
			{ returnDocument : "after" }
		)
	}
}
