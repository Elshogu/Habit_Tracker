import { RegistroDocumento } from "@/shared/infraestructura/clases/dtos/documentos/registro.documento"
import { MongoConsulta } from "@/shared/infraestructura/clases/mongo/mongo-consulta"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { Collection, ObjectId } from "mongodb"

export interface RegistrosMesInput{
	readonly usuarioId : string
	readonly habitoId : string
	readonly mes : string
}

// El mes entero en una consulta: la espiral se pinta de golpe, no en 31
// peticiones. El filtro por prefijo funciona porque la fecha es texto ordenable.
export class RegistrosMesQuery extends MongoConsulta<
	RegistrosMesInput,
	RegistroDocumento[],
	RegistroDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.REGISTROS
	}

	protected async Consultar(
		coleccion : Collection<RegistroDocumento>,
		input : RegistrosMesInput
	) : Promise<RegistroDocumento[]>{
		if(!ObjectId.isValid(input.habitoId)){ return [] }

		return await coleccion
			.find({
				usuarioId : new ObjectId(input.usuarioId),
				habitoId : new ObjectId(input.habitoId),
				fecha : { $gte : `${input.mes}-01`, $lte : `${input.mes}-31` }
			})
			.sort({ fecha : 1 })
			.toArray()
	}
}
