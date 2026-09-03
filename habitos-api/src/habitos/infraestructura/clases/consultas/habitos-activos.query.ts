import { MongoConsulta } from "@/shared/infraestructura/clases/mongo/mongo-consulta"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { EstadoHabito } from "@/src/habitos/dominio/enums/habito.enums"
import { HabitoDocumento } from "@/shared/infraestructura/clases/dtos/documentos/habito.documento"
import { Collection, ObjectId } from "mongodb"

export class HabitosActivosQuery extends MongoConsulta<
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
		return await coleccion
			.find({ usuarioId : new ObjectId(usuarioId), estado : EstadoHabito.ACTIVO })
			.sort({ orden : 1, creadoEn : 1 })
			.toArray()
	}
}
