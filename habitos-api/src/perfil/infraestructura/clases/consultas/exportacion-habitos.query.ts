import { HabitoDocumento } from "@/shared/infraestructura/clases/dtos/documentos/habito.documento"
import { MongoConsulta } from "@/shared/infraestructura/clases/mongo/mongo-consulta"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { Collection, ObjectId } from "mongodb"

// Todos los hábitos, en cualquier estado: una exportación que se dejara fuera
// los archivados no serviría para lo que existe, que es llevarse el histórico
// entero. Orden estable por fecha de creación para que dos exportaciones
// seguidas den el mismo archivo.
export class ExportacionHabitosQuery extends MongoConsulta<
	string,
	HabitoDocumento[],
	HabitoDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.HABITOS
	}

	protected async Consultar(
		coleccion : Collection<HabitoDocumento>,
		usuarioId : string
	) : Promise<HabitoDocumento[]>{
		if(!ObjectId.isValid(usuarioId)){ return [] }

		return await coleccion
			.find({ usuarioId : new ObjectId(usuarioId) })
			.sort({ creadoEn : 1, _id : 1 })
			.toArray()
	}
}
