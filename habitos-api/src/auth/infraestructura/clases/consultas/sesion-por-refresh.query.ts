import { MongoConsulta } from "@/shared/infraestructura/clases/mongo/mongo-consulta"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { SesionDocumento } from "@/shared/infraestructura/clases/dtos/documentos/sesion.documento"
import { Collection } from "mongodb"

/**
 * Sólo se usa para el caso feo: la rotación no encontró sesión viva con ese
 * hash. Si el hash sí existe pero está revocado o vencido, es un token
 * reutilizado y hay que revocar todo lo del usuario.
*/
export class SesionPorRefreshQuery extends MongoConsulta<
	string,
	SesionDocumento | null,
	SesionDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.SESIONES
	}

	protected async Consultar(
		coleccion : Collection<SesionDocumento>,
		refreshTokenHash : string
	) : Promise<SesionDocumento | null>{
		return await coleccion.findOne({
			$or : [
				{ refreshTokenHash },
				{ refreshTokenHashPrevio : refreshTokenHash }
			]
		})
	}
}
