import { Frecuencia } from "@/src/habitos/dominio/clases/frecuencia-habito"

export interface HabitoElegido{
	readonly nombre : string
	readonly icono : string
	readonly color : string
	readonly privado ?: boolean
	readonly recordatorio ?: string | null
	readonly frecuencia ?: Frecuencia
}

export class CompletarOnboardingUseCaseInputDTO{
	constructor(
		readonly usuarioId : string,
		readonly obligatorios : readonly HabitoElegido[],
		readonly opcionales : readonly HabitoElegido[]
	){
		this.usuarioId = usuarioId
		this.obligatorios = obligatorios
		this.opcionales = opcionales
	}
}
