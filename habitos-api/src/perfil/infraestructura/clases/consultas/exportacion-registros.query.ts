import { RegistroDocumento } from "@/shared/infraestructura/clases/dtos/documentos/registro.documento"
import { MongoConsulta } from "@/shared/infraestructura/clases/mongo/mongo-consulta"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { Collection, ObjectId } from "mongodb"

export interface RegistroExportado{
	readonly habitoId : string
	readonly fecha : string
	readonly cumplido : boolean
	readonly marcadoEn : string
}

// El histórico completo, sin recorte por fecha. `RegistrosUsuarioQuery` no vale
// aquí: nació para las estadísticas, arranca en un `desde` y no proyecta
// `marcadoEn`. En una exportación ese dato importa, porque distingue el día que
// se cumplió del momento en que se marcó.
export class ExportacionRegistrosQuery extends MongoConsulta<
	string,
	RegistroExportado[],
	RegistroDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.REGISTROS
	}

	protected async Consultar(
		coleccion : Collection<RegistroDocumento>,
		usuarioId : string
	) : Promise<RegistroExportado[]>{
		if(!ObjectId.isValid(usuarioId)){ return [] }

		const documentos = await coleccion
			.find(
				{ usuarioId : new ObjectId(usuarioId) },
				{ projection : { habitoId : 1, fecha : 1, cumplido : 1, marcadoEn : 1, _id : 0 } }
			)
			.sort({ fecha : 1 })
			.toArray()

		return documentos.map(documento => ({
			habitoId : documento.habitoId.toHexString(),
			fecha : documento.fecha,
			cumplido : documento.cumplido,
			marcadoEn : documento.marcadoEn.toISOString()
		}))
	}
}
