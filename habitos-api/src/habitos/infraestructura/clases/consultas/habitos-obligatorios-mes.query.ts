import { MongoConsulta } from "@/shared/infraestructura/clases/mongo/mongo-consulta"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { EstadoHabito, TipoHabito } from "@/src/habitos/dominio/enums/habito.enums"
import { HabitoDocumento } from "@/shared/infraestructura/clases/dtos/documentos/habito.documento"
import { Collection, ObjectId } from "mongodb"

export interface HabitosObligatoriosMesInput{
	readonly usuarioId : string
	readonly mes : string
}

export class HabitosObligatoriosMesQuery extends MongoConsulta<
	HabitosObligatoriosMesInput,
	HabitoDocumento[],
	HabitoDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.HABITOS
	}

	protected async Consultar(
		coleccion : Collection<HabitoDocumento>,
		input : HabitosObligatoriosMesInput
	) : Promise<HabitoDocumento[]>{
		return await coleccion
			.find({
				usuarioId : new ObjectId(input.usuarioId),
				tipo : TipoHabito.OBLIGATORIO,
				mesAsignado : input.mes,
				estado : EstadoHabito.ACTIVO
			})
			.sort({ orden : 1 })
			.toArray()
	}
}
