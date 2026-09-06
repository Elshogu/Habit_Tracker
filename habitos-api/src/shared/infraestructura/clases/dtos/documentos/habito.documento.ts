import { Frecuencia } from "@/src/habitos/dominio/clases/frecuencia-habito"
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
	// Hora "HH:MM" del recordatorio diario; null si no recuerda nada. El aviso
	// lo programa el teléfono: aquí solo vive la preferencia, para que sobreviva
	// a reinstalar y se comparta entre dispositivos.
	recordatorio : string | null
	// Cada cuánto toca. Los documentos anteriores no lo traen y se leen como
	// diarios, que es lo que eran.
	frecuencia ?: Frecuencia
}
