import { MongoRepositorio } from "@/shared/infraestructura/clases/mongo/mongo-repositorio"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { UsuarioDocumento } from "@/shared/infraestructura/clases/dtos/documentos/usuario.documento"
import { Collection, ObjectId } from "mongodb"

export interface UsuarioMarcarOnboardingInput{
	readonly usuarioId : string
	readonly mesObligatoriosVigente : string
}

/**
 * Cierra el onboarding y fija a qué mes pertenecen los obligatorios recién
 * elegidos. Ese mes es lo que después dispara el cierre de mes.
*/
export class UsuarioMarcarOnboardingRepository extends MongoRepositorio<
	UsuarioMarcarOnboardingInput,
	void,
	UsuarioDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.USUARIOS
	}

	protected async Operacion(
		coleccion : Collection<UsuarioDocumento>,
		input : UsuarioMarcarOnboardingInput
	) : Promise<void>{
		await coleccion.updateOne(
			{ _id : new ObjectId(input.usuarioId) },
			{
				$set : {
					onboardingCompletado : true,
					mesObligatoriosVigente : input.mesObligatoriosVigente
				}
			}
		)
	}
}
