import { ToqueDocumento } from "@/shared/infraestructura/clases/dtos/documentos/toque.documento"
import { MongoConsulta } from "@/shared/infraestructura/clases/mongo/mongo-consulta"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { Collection, ObjectId } from "mongodb"

// Sólo el número, para el globo del avatar. Mismo motivo que en las
// solicitudes: traer la lista entera sería demasiado para algo que se consulta
// cada vez que la pantalla vuelve al frente.
export class ToquesSinVerQuery extends MongoConsulta<
	string,
	number,
	ToqueDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.TOQUES
	}

	protected async Consultar(
		coleccion : Collection<ToqueDocumento>,
		usuarioId : string
	) : Promise<number>{
		if(!ObjectId.isValid(usuarioId)){ return 0 }

		return await coleccion.countDocuments({
			paraUsuarioId : new ObjectId(usuarioId),
			vistoEn : null
		})
	}
}
