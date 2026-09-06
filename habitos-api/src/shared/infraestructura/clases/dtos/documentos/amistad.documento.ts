import { EstadoAmistad } from "@/src/amigos/dominio/enums/amistad.enums"
import { ObjectId } from "mongodb"

// Una fila por relación, no dos.
//
// El único va sobre `par`, una cadena escalar con los dos ids ordenados, y no
// sobre `participantes`. Un único sobre un arreglo es multikey: indexa cada
// elemento por separado, así que exigiría que cada usuario apareciera en una
// sola amistad de toda la colección, no que el par no se repita.
export interface AmistadDocumento{
	_id : ObjectId
	/** Los dos ids ordenados y unidos: identifica la pareja en un solo valor. */
	par : string
	participantes : ObjectId[]
	solicitanteId : ObjectId
	destinatarioId : ObjectId
	estado : EstadoAmistad
	creadaEn : Date
	resueltaEn : Date | null
}
