import { ObjectId } from "mongodb"

// El refresh token nunca se guarda en claro, sólo su hash. Quien leyera la base
// no podría suplantar sesiones.
export interface SesionDocumento{
	_id : ObjectId
	usuarioId : ObjectId
	refreshTokenHash : string
	// Hash previo a la última rotación. Sin esto no hay detección de reuso: el
	// token viejo desaparece de la base y presentarlo se vería como uno inventado.
	refreshTokenHashPrevio : string | null
	dispositivo : string
	creadaEn : Date
	expiraEn : Date
	revocada : boolean
}
