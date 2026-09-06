import { HabitoDocumento } from "@/shared/infraestructura/clases/dtos/documentos/habito.documento"
import { MongoConsulta } from "@/shared/infraestructura/clases/mongo/mongo-consulta"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { EstadoHabito } from "@/src/habitos/dominio/enums/habito.enums"
import { Collection, ObjectId } from "mongodb"

// Los archivados mas recientes primero: al abrir la lista, lo ultimo que
// archivaste es lo que probablemente vienes a buscar.
export class HabitosArchivadosQuery extends MongoConsulta<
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
			.find({
				usuarioId : new ObjectId(usuarioId),
				estado : EstadoHabito.ARCHIVADO
			})
			.sort({ archivadoEn : -1 })
			.toArray()
	}
}
