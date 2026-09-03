import { ObjectId } from "mongodb"

/**
 * Una marca de un día. La fecha es un día de calendario en texto, no un Date:
 * el tracker razona en días del usuario, no en instantes UTC.
*/
export interface RegistroDocumento{
	_id : ObjectId
	usuarioId : ObjectId
	habitoId : ObjectId
	fecha : string
	cumplido : boolean
	marcadoEn : Date
}
