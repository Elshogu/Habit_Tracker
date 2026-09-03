import { AccionHabitoVencido } from "@/src/cierreMes/dominio/enums/cierre-mes.enums"
import { OBLIGATORIOS_POR_MES } from "@/src/habitos/dominio/constantes/habito.consts"
import { HabitoElegidoRequestDTO } from "@/src/habitos/presentacion/dtos/peticion/habito-elegido.request.dto"
import { Type } from "class-transformer"
import {
	ArrayMaxSize,
	ArrayMinSize,
	IsArray,
	IsEnum,
	IsNotEmpty,
	IsString,
	ValidateNested
} from "class-validator"

export class DecisionHabitoVencidoRequestDTO{
	@IsNotEmpty()
	@IsString()
	readonly habitoId : string

	@IsEnum(AccionHabitoVencido)
	readonly accion : AccionHabitoVencido

	constructor(
		habitoId : string,
		accion : AccionHabitoVencido
	){
		this.habitoId = habitoId
		this.accion = accion
	}
}

export class ResolverCierreMesRequestDTO{
	@IsArray()
	@ValidateNested({ each : true })
	@Type(() => DecisionHabitoVencidoRequestDTO)
	readonly decisiones : DecisionHabitoVencidoRequestDTO[]

	@IsArray()
	@ArrayMinSize(OBLIGATORIOS_POR_MES)
	@ArrayMaxSize(OBLIGATORIOS_POR_MES)
	@ValidateNested({ each : true })
	@Type(() => HabitoElegidoRequestDTO)
	readonly nuevosObligatorios : HabitoElegidoRequestDTO[]

	constructor(
		decisiones : DecisionHabitoVencidoRequestDTO[],
		nuevosObligatorios : HabitoElegidoRequestDTO[]
	){
		this.decisiones = decisiones
		this.nuevosObligatorios = nuevosObligatorios
	}
}
