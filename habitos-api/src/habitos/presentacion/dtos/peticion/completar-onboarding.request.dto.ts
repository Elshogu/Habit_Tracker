import { LIMITE_OPCIONALES, OBLIGATORIOS_POR_MES } from "@/src/habitos/dominio/constantes/habito.consts"
import { HabitoElegidoRequestDTO } from "@/src/habitos/presentacion/dtos/peticion/habito-elegido.request.dto"
import { Type } from "class-transformer"
import { ArrayMaxSize, ArrayMinSize, IsArray, ValidateNested } from "class-validator"

export class CompletarOnboardingRequestDTO{
	@IsArray()
	@ArrayMinSize(OBLIGATORIOS_POR_MES)
	@ArrayMaxSize(OBLIGATORIOS_POR_MES)
	@ValidateNested({ each : true })
	@Type(() => HabitoElegidoRequestDTO)
	readonly obligatorios : HabitoElegidoRequestDTO[]

	@IsArray()
	@ArrayMaxSize(LIMITE_OPCIONALES)
	@ValidateNested({ each : true })
	@Type(() => HabitoElegidoRequestDTO)
	readonly opcionales : HabitoElegidoRequestDTO[]

	constructor(
		obligatorios : HabitoElegidoRequestDTO[],
		opcionales : HabitoElegidoRequestDTO[]
	){
		this.obligatorios = obligatorios
		this.opcionales = opcionales
	}
}
