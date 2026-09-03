import { RegistroDocumento } from "@/shared/infraestructura/clases/dtos/documentos/registro.documento"
import { MongoConsulta } from "@/shared/infraestructura/clases/mongo/mongo-consulta"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { Collection, ObjectId } from "mongodb"

export interface FechasCumplidasInput{
	readonly usuarioId : string
	readonly habitoId : string
	readonly desde : string
	readonly hasta : string
}

/**
 * Sólo las fechas en verde de una ventana, para calcular la racha. Se proyecta
 * únicamente el campo fecha: no hace falta traer el documento entero.
*/
export class FechasCumplidasQuery extends MongoConsulta<
	FechasCumplidasInput,
	string[],
	RegistroDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.REGISTROS
	}

	protected async Consultar(
		coleccion : Collection<RegistroDocumento>,
		input : FechasCumplidasInput
	) : Promise<string[]>{
		if(!ObjectId.isValid(input.habitoId)){ return [] }

		const documentos = await coleccion
			.find(
				{
					usuarioId : new ObjectId(input.usuarioId),
					habitoId : new ObjectId(input.habitoId),
					cumplido : true,
					fecha : { $gte : input.desde, $lte : input.hasta }
				},
				{ projection : { fecha : 1, _id : 0 } }
			)
			.toArray()

		return documentos.map(documento => documento.fecha)
	}
}
