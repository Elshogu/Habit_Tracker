import { EstadoHabito, TipoHabito } from "@/src/habitos/dominio/enums/habito.enums"
import { ObjectId } from "mongodb"

export interface HabitoDocumento{
	_id : ObjectId
	usuarioId : ObjectId
	nombre : string
	icono : string
	color : string
	tipo : TipoHabito
	// Mes "AAAA-MM" en que se asumió como obligatorio; null si es opcional.
	mesAsignado : string | null
	estado : EstadoHabito
	orden : number
	creadoEn : Date
	archivadoEn : Date | null
	// Privado: no se muestra a los amigos. Sus rachas sí dan emblemas.
	privado : boolean
}
