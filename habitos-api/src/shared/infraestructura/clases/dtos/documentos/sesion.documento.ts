import { ObjectId } from "mongodb"

/**
 * El refresh token NUNCA se guarda en claro: sólo su hash. Si alguien leyera
 * la base, no podría suplantar sesiones con lo que hay ahí.
*/
export interface SesionDocumento{
	_id : ObjectId
	usuarioId : ObjectId
	refreshTokenHash : string
	/**
	 * Hash del token anterior a la ultima rotacion.
	 *
	 * Sin esto la deteccion de reuso es imposible: la rotacion sobreescribe el
	 * hash vigente y el token viejo deja de existir en la base, asi que
	 * presentarlo se veria igual que presentar uno inventado.
	*/
	refreshTokenHashPrevio : string | null
	dispositivo : string
	creadaEn : Date
	expiraEn : Date
	revocada : boolean
}
