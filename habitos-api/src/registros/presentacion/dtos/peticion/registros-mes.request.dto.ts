import { IsNotEmpty, IsString, Matches } from "class-validator"

const FORMATO_MES = /^\d{4}-\d{2}$/

export class RegistrosMesRequestDTO{
	@IsNotEmpty()
	@IsString()
	readonly habitoId : string

	@IsNotEmpty()
	@Matches(FORMATO_MES, { message : "El mes debe venir como AAAA-MM" })
	readonly mes : string

	constructor(
		habitoId : string,
		mes : string
	){
		this.habitoId = habitoId
		this.mes = mes
	}
}
