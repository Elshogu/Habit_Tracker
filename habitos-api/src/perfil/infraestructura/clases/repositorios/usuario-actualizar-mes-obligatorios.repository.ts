import { UsuarioDocumento } from "@/shared/infraestructura/clases/dtos/documentos/usuario.documento"
import { MongoRepositorio } from "@/shared/infraestructura/clases/mongo/mongo-repositorio"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { Collection, ObjectId } from "mongodb"

export interface UsuarioActualizarMesObligatoriosInput{
	readonly usuarioId : string
	readonly mesAnterior : string
	readonly mesNuevo : string
}

// El filtro incluye el mes anterior a propósito: si dos cierres llegan juntos,
// sólo el primero encuentra el documento.
export class UsuarioActualizarMesObligatoriosRepository extends MongoRepositorio<
	UsuarioActualizarMesObligatoriosInput,
	boolean,
	UsuarioDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.USUARIOS
	}

	protected async Operacion(
		coleccion : Collection<UsuarioDocumento>,
		input : UsuarioActualizarMesObligatoriosInput
	) : Promise<boolean>{
		const resultado = await coleccion.updateOne(
			{
				_id : new ObjectId(input.usuarioId),
				mesObligatoriosVigente : input.mesAnterior
			},
			{ $set : { mesObligatoriosVigente : input.mesNuevo } }
		)

		return resultado.modifiedCount === 1
	}
}
