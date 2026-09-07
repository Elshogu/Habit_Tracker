import { TipoToque } from "@/src/amigos/dominio/enums/toque.enums"
import { ObjectId } from "mongodb"

// Un empujón de ánimo entre amigos. Se guarda en vez de enviarse y ya, porque
// el aviso se ve al abrir la app: sin fila en la base no habría nada que
// mostrarle a quien lo recibe.
export interface ToqueDocumento{
	_id : ObjectId
	deUsuarioId : ObjectId
	paraUsuarioId : ObjectId
	tipo : TipoToque
	/** Día "AAAA-MM-DD" en que se envió. Es lo que limita a uno por día. */
	dia : string
	creadoEn : Date
	/** Cuándo lo vio quien lo recibió; null mientras no abra la pantalla. */
	vistoEn : Date | null
}
