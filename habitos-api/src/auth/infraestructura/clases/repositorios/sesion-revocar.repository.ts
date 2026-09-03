import { MongoRepositorio } from "@/shared/infraestructura/clases/mongo/mongo-repositorio"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { SesionDocumento } from "@/shared/infraestructura/clases/dtos/documentos/sesion.documento"
import { Collection } from "mongodb"

export interface SesionRevocarInput{
	readonly refreshTokenHash : string
}

export class SesionRevocarRepository extends MongoRepositorio<
	SesionRevocarInput,
	void,
	SesionDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.SESIONES
	}

	protected async Operacion(
		coleccion : Collection<SesionDocumento>,
		input : SesionRevocarInput
	) : Promise<void>{
		await coleccion.updateOne(
			{ refreshTokenHash : input.refreshTokenHash },
			{ $set : { revocada : true } }
		)
	}
}
