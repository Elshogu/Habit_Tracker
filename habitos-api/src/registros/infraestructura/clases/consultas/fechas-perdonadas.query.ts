import { RegistroDocumento } from "@/shared/infraestructura/clases/dtos/documentos/registro.documento"
import { MongoConsulta } from "@/shared/infraestructura/clases/mongo/mongo-consulta"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { Collection, ObjectId } from "mongodb"

export interface FechasPerdonadasInput{
	readonly usuarioId : string
	readonly habitoId : string
	readonly desde : string
	readonly hasta : string
}

// Los días que el usuario salvó con el comodín del mes. Van aparte de las
// fechas cumplidas porque no son lo mismo: un perdonado no suma a la racha, sólo
// impide que el tramo se corte.
export class FechasPerdonadasQuery extends MongoConsulta<
	FechasPerdonadasInput,
	string[],
	RegistroDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.REGISTROS
	}

	protected async Consultar(
		coleccion : Collection<RegistroDocumento>,
		input : FechasPerdonadasInput
	) : Promise<string[]>{
		if(!ObjectId.isValid(input.habitoId)){ return [] }

		const documentos = await coleccion
			.find(
				{
					usuarioId : new ObjectId(input.usuarioId),
					habitoId : new ObjectId(input.habitoId),
					comodin : true,
					fecha : { $gte : input.desde, $lte : input.hasta }
				},
				{ projection : { fecha : 1, _id : 0 } }
			)
			.toArray()

		return documentos.map(documento => documento.fecha)
	}
}
