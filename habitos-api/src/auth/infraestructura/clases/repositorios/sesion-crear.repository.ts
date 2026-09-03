import { MongoRepositorio } from "@/shared/infraestructura/clases/mongo/mongo-repositorio"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { SesionDocumento } from "@/shared/infraestructura/clases/dtos/documentos/sesion.documento"
import { Collection, ObjectId } from "mongodb"

export interface SesionCrearInput{
	readonly usuarioId : string
	readonly refreshTokenHash : string
	readonly dispositivo : string
	readonly expiraEn : Date
}

export class SesionCrearRepository extends MongoRepositorio<
	SesionCrearInput,
	void,
	SesionDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.SESIONES
	}

	protected async Operacion(
		coleccion : Collection<SesionDocumento>,
		input : SesionCrearInput
	) : Promise<void>{
		await coleccion.insertOne({
			_id : new ObjectId(),
			usuarioId : new ObjectId(input.usuarioId),
			refreshTokenHash : input.refreshTokenHash,
			refreshTokenHashPrevio : null,
			dispositivo : input.dispositivo,
			creadaEn : new Date(),
			expiraEn : input.expiraEn,
			revocada : false
		})
	}
}
