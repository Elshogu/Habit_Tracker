import { MongoRepositorio } from "@/shared/infraestructura/clases/mongo/mongo-repositorio"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { EstadoHabito } from "@/src/habitos/dominio/enums/habito.enums"
import { HabitoDocumento } from "@/shared/infraestructura/clases/dtos/documentos/habito.documento"
import { Collection, ObjectId } from "mongodb"

export interface HabitoArchivarInput{
	readonly habitoId : string
	readonly usuarioId : string
}

/**
 * Archivar, nunca borrar: el histórico de registros del hábito sigue contando
 * para las estadísticas y los emblemas ya ganados.
*/
export class HabitoArchivarRepository extends MongoRepositorio<
	HabitoArchivarInput,
	HabitoDocumento | null,
	HabitoDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.HABITOS
	}

	protected async Operacion(
		coleccion : Collection<HabitoDocumento>,
		input : HabitoArchivarInput
	) : Promise<HabitoDocumento | null>{
		return await coleccion.findOneAndUpdate(
			{
				_id : new ObjectId(input.habitoId),
				usuarioId : new ObjectId(input.usuarioId),
				estado : EstadoHabito.ACTIVO
			},
			{
				$set : {
					estado : EstadoHabito.ARCHIVADO,
					archivadoEn : new Date()
				}
			},
			{ returnDocument : "after" }
		)
	}
}
