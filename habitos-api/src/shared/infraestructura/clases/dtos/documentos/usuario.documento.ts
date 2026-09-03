import { ObjectId } from "mongodb"

/**
 * Forma del documento en la colección "usuarios". Es el contrato con la base:
 * si cambia aquí, cambia en Mongo.
*/
export interface UsuarioDocumento{
	_id : ObjectId
	googleSub : string
	correo : string
	nombre : string
	fotoUrl : string
	creadoEn : Date
	ultimoAcceso : Date
	/** El onboarding pide los 2 hábitos obligatorios; hasta entonces es false. */
	onboardingCompletado : boolean
	/** Mes "AAAA-MM" al que pertenecen los obligatorios vigentes. */
	mesObligatoriosVigente : string
}
