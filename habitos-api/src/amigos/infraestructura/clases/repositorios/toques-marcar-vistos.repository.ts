import { ToqueDocumento } from "@/shared/infraestructura/clases/dtos/documentos/toque.documento"
import { MongoRepositorio } from "@/shared/infraestructura/clases/mongo/mongo-repositorio"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { Collection, ObjectId } from "mongodb"

// El filtro lleva paraUsuarioId: nadie puede marcar como vistos los toques de
// otra persona, ni siquiera los que le envió.
export class ToquesMarcarVistosRepository extends MongoRepositorio<
	string,
	number,
	ToqueDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.TOQUES
	}

	protected async Operacion(
		coleccion : Collection<ToqueDocumento>,
		usuarioId : string
	) : Promise<number>{
		if(!ObjectId.isValid(usuarioId)){ return 0 }

		const resultado = await coleccion.updateMany(
			{ paraUsuarioId : new ObjectId(usuarioId), vistoEn : null },
			{ $set : { vistoEn : new Date() } }
		)

		return resultado.modifiedCount
	}
}
