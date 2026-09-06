import { HabitoDocumento } from "@/shared/infraestructura/clases/dtos/documentos/habito.documento"
import { MongoRepositorio } from "@/shared/infraestructura/clases/mongo/mongo-repositorio"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { EstadoHabito, TipoHabito } from "@/src/habitos/dominio/enums/habito.enums"
import { Collection, ObjectId } from "mongodb"

export interface HabitoRestaurarInput{
	readonly habitoId : string
	readonly usuarioId : string
	readonly orden : number
}

// Vuelve como opcional aunque se archivara siendo obligatorio: los
// obligatorios son el compromiso de un mes concreto y ese mes ya paso.
// Restaurarlo como obligatorio falsearia el compromiso del mes en curso.
export class HabitoRestaurarRepository extends MongoRepositorio<
	HabitoRestaurarInput,
	HabitoDocumento | null,
	HabitoDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.HABITOS
	}

	protected async Operacion(
		coleccion : Collection<HabitoDocumento>,
		input : HabitoRestaurarInput
	) : Promise<HabitoDocumento | null>{
		if(!ObjectId.isValid(input.habitoId)){ return null }

		return await coleccion.findOneAndUpdate(
			{
				_id : new ObjectId(input.habitoId),
				usuarioId : new ObjectId(input.usuarioId),
				estado : EstadoHabito.ARCHIVADO
			},
			{
				$set : {
					estado : EstadoHabito.ACTIVO,
					tipo : TipoHabito.OPCIONAL,
					mesAsignado : null,
					archivadoEn : null,
					orden : input.orden
				}
			},
			{ returnDocument : "after" }
		)
	}
}
