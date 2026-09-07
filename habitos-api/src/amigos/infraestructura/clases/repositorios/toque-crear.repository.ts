import { ToqueDocumento } from "@/shared/infraestructura/clases/dtos/documentos/toque.documento"
import {
	esErrorDuplicado,
	MongoRepositorio
} from "@/shared/infraestructura/clases/mongo/mongo-repositorio"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { TipoToque } from "@/src/amigos/dominio/enums/toque.enums"
import { Collection, ObjectId } from "mongodb"

export interface ToqueCrearInput{
	readonly deUsuarioId : string
	readonly paraUsuarioId : string
	readonly tipo : TipoToque
	readonly dia : string
}

// `null` cuando ya había un toque de ese día: el índice único lo rechaza y eso
// no es un fallo, es la regla aplicándose. Dos peticiones simultáneas acaban
// igual que dos seguidas.
export class ToqueCrearRepository extends MongoRepositorio<
	ToqueCrearInput,
	ToqueDocumento | null,
	ToqueDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.TOQUES
	}

	protected async Operacion(
		coleccion : Collection<ToqueDocumento>,
		input : ToqueCrearInput
	) : Promise<ToqueDocumento | null>{
		const documento : ToqueDocumento = {
			_id : new ObjectId(),
			deUsuarioId : new ObjectId(input.deUsuarioId),
			paraUsuarioId : new ObjectId(input.paraUsuarioId),
			tipo : input.tipo,
			dia : input.dia,
			creadoEn : new Date(),
			vistoEn : null
		}

		try{
			await coleccion.insertOne(documento)
		}catch(error){
			if(esErrorDuplicado(error)){ return null }

			throw error
		}

		return documento
	}
}
