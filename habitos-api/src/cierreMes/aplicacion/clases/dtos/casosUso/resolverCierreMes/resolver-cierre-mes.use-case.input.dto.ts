import { Frecuencia } from "@/src/habitos/dominio/clases/frecuencia-habito"

import { AccionHabitoVencido } from "@/src/cierreMes/dominio/enums/cierre-mes.enums"

export interface DecisionHabitoVencido{
	readonly habitoId : string
	readonly accion : AccionHabitoVencido
}

export interface HabitoObligatorioNuevo{
	readonly nombre : string
	readonly icono : string
	readonly color : string
	readonly privado ?: boolean
	readonly recordatorio ?: string | null
	readonly frecuencia ?: Frecuencia
}

export class ResolverCierreMesUseCaseInputDTO{
	constructor(
		readonly usuarioId : string,
		readonly decisiones : readonly DecisionHabitoVencido[],
		readonly nuevosObligatorios : readonly HabitoObligatorioNuevo[]
	){
		this.usuarioId = usuarioId
		this.decisiones = decisiones
		this.nuevosObligatorios = nuevosObligatorios
	}
}
