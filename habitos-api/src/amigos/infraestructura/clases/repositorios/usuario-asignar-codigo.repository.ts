import { UsuarioDocumento } from "@/shared/infraestructura/clases/dtos/documentos/usuario.documento"
import { MongoRepositorio } from "@/shared/infraestructura/clases/mongo/mongo-repositorio"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { Collection, ObjectId } from "mongodb"

export interface UsuarioAsignarCodigoInput{
	readonly usuarioId : string
	readonly codigo : string
}

// El filtro exige que el código siga vacío: si dos peticiones piden el código
// a la vez, sólo una escribe y la otra relee el que quedó.
export class UsuarioAsignarCodigoRepository extends MongoRepositorio<
	UsuarioAsignarCodigoInput,
	UsuarioDocumento | null,
	UsuarioDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.USUARIOS
	}

	protected async Operacion(
		coleccion : Collection<UsuarioDocumento>,
		input : UsuarioAsignarCodigoInput
	) : Promise<UsuarioDocumento | null>{
		return await coleccion.findOneAndUpdate(
			{
				_id : new ObjectId(input.usuarioId),
				codigoAmigo : { $in : [ null, "" ] }
			},
			{ $set : { codigoAmigo : input.codigo } },
			{ returnDocument : "after" }
		)
	}
}
