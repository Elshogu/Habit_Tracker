import { ObjectId } from "mongodb"

export interface EmblemaDocumento{
	_id : ObjectId
	usuarioId : ObjectId
	habitoId : ObjectId
	codigo : string
	obtenidoEn : Date
}
