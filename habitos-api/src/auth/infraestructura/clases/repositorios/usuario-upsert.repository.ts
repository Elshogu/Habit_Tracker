import { MongoRepositorio } from "@/shared/infraestructura/clases/mongo/mongo-repositorio"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { FechaHabito } from "@/shared/dominio/clases/fecha-habito"
import { UsuarioDocumento } from "@/shared/infraestructura/clases/dtos/documentos/usuario.documento"
import { IdentidadDTO } from "@/src/auth/infraestructura/clases/dtos/servicios/identidad.dto"
import { Collection } from "mongodb"

/**
 * Crea el usuario en su primer login y actualiza nombre/foto en los
 * siguientes. La llave es googleSub, no el correo: Google permite cambiar el
 * correo de una cuenta, pero el sub es permanente.
*/
export class UsuarioUpsertRepository extends MongoRepositorio<
	IdentidadDTO,
	UsuarioDocumento,
	UsuarioDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.USUARIOS
	}

	protected async Operacion(
		coleccion : Collection<UsuarioDocumento>,
		input : IdentidadDTO
	) : Promise<UsuarioDocumento>{
		const ahora = new Date()

		const resultado = await coleccion.findOneAndUpdate(
			{ googleSub : input.googleSub },
			{
				$set : {
					correo : input.correo,
					nombre : input.nombre,
					fotoUrl : input.fotoUrl,
					ultimoAcceso : ahora
				},
				$setOnInsert : {
					creadoEn : ahora,
					onboardingCompletado : false,
					mesObligatoriosVigente : FechaHabito.mesActualUTC(ahora)
				}
			},
			{ upsert : true, returnDocument : "after" }
		)

		return resultado as UsuarioDocumento
	}
}
