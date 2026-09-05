import { MongoRepositorio } from "@/shared/infraestructura/clases/mongo/mongo-repositorio"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { SesionDocumento } from "@/shared/infraestructura/clases/dtos/documentos/sesion.documento"
import { Collection } from "mongodb"

export interface SesionRotarInput{
	readonly hashAnterior : string
	readonly hashNuevo : string
	readonly expiraEn : Date
}

// findOneAndUpdate atómico: dos peticiones con el mismo token, sólo gana una.
// La perdedora recibe null, que el servicio lee como reutilización.
export class SesionRotarRepository extends MongoRepositorio<
	SesionRotarInput,
	SesionDocumento | null,
	SesionDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.SESIONES
	}

	protected async Operacion(
		coleccion : Collection<SesionDocumento>,
		input : SesionRotarInput
	) : Promise<SesionDocumento | null>{
		return await coleccion.findOneAndUpdate(
			{
				refreshTokenHash : input.hashAnterior,
				revocada : false,
				expiraEn : { $gt : new Date() }
			},
			{
				$set : {
					refreshTokenHash : input.hashNuevo,
					refreshTokenHashPrevio : input.hashAnterior,
					expiraEn : input.expiraEn
				}
			},
			{ returnDocument : "after" }
		)
	}
}
