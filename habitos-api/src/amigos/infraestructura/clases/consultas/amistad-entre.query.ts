import { AmistadDocumento } from "@/shared/infraestructura/clases/dtos/documentos/amistad.documento"
import { MongoConsulta } from "@/shared/infraestructura/clases/mongo/mongo-consulta"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { ParAmistad } from "@/src/amigos/dominio/clases/par-amistad"
import { Collection } from "mongodb"

export interface AmistadEntreInput{
	readonly unoId : string
	readonly otroId : string
}

// Da igual quién pidió a quién: si ya existe la fila en cualquier sentido, no
// se crea otra.
export class AmistadEntreQuery extends MongoConsulta<
	AmistadEntreInput,
	AmistadDocumento | null,
	AmistadDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.AMISTADES
	}

	protected async Consultar(
		coleccion : Collection<AmistadDocumento>,
		input : AmistadEntreInput
	) : Promise<AmistadDocumento | null>{
		return await coleccion.findOne({
			par : ParAmistad.de(input.unoId, input.otroId)
		})
	}
}
