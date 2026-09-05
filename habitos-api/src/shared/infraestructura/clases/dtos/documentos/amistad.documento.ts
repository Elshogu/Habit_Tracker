import { EstadoAmistad } from "@/src/amigos/dominio/enums/amistad.enums"
import { ObjectId } from "mongodb"

// Una fila por relación, no dos. El par se guarda ordenado en `participantes`
// para que el índice único impida duplicarla en cualquier sentido.
export interface AmistadDocumento{
	_id : ObjectId
	participantes : ObjectId[]
	solicitanteId : ObjectId
	destinatarioId : ObjectId
	estado : EstadoAmistad
	creadaEn : Date
	resueltaEn : Date | null
}
