import { RegistroDocumento } from "@/shared/infraestructura/clases/dtos/documentos/registro.documento"
import { MongoConsulta } from "@/shared/infraestructura/clases/mongo/mongo-consulta"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { Collection, ObjectId } from "mongodb"

export interface RegistrosUsuarioInput{
	readonly usuarioId : string
	readonly desde : string
}

export interface RegistroResumen{
	readonly habitoId : string
	readonly fecha : string
	readonly cumplido : boolean
}

// Todas las marcas del usuario desde una fecha, de todos sus hábitos a la vez.
// Se proyecta lo mínimo: con doce meses y siete hábitos son unos dos mil
// documentos, y traerlos enteros sería cargar campos que nadie va a leer.
export class RegistrosUsuarioQuery extends MongoConsulta<
	RegistrosUsuarioInput,
	RegistroResumen[],
	RegistroDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.REGISTROS
	}

	protected async Consultar(
		coleccion : Collection<RegistroDocumento>,
		input : RegistrosUsuarioInput
	) : Promise<RegistroResumen[]>{
		if(!ObjectId.isValid(input.usuarioId)){ return [] }

		const documentos = await coleccion
			.find(
				{
					usuarioId : new ObjectId(input.usuarioId),
					fecha : { $gte : input.desde }
				},
				{ projection : { habitoId : 1, fecha : 1, cumplido : 1, _id : 0 } }
			)
			.toArray()

		return documentos.map(documento => ({
			habitoId : documento.habitoId.toHexString(),
			fecha : documento.fecha,
			cumplido : documento.cumplido
		}))
	}
}
