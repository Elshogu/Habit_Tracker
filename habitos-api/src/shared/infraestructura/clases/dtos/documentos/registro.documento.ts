import { ObjectId } from "mongodb"

// La fecha es un día de calendario en texto, no un Date: el tracker razona en
// días del usuario, no en instantes UTC.
export interface RegistroDocumento{
	_id : ObjectId
	usuarioId : ObjectId
	habitoId : ObjectId
	fecha : string
	cumplido : boolean
	marcadoEn : Date
	// El fallo de ese día se salvó con el comodín del mes. Sólo tiene sentido
	// junto a `cumplido : false`. Se guarda en vez de deducirse: es una decisión
	// del usuario, y deducirla impedía preguntarle si quería gastarlo.
	comodin ?: boolean
}
