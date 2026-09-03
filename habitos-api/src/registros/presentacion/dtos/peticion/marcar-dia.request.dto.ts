import { IsBoolean, IsNotEmpty, IsString, Matches } from "class-validator"

const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/

export class MarcarDiaRequestDTO{
	@IsNotEmpty()
	@IsString()
	readonly habitoId : string

	@IsNotEmpty()
	@Matches(FORMATO_FECHA, { message : "La fecha debe venir como AAAA-MM-DD" })
	readonly fecha : string

	@IsBoolean()
	readonly cumplido : boolean

	constructor(
		habitoId : string,
		fecha : string,
		cumplido : boolean
	){
		this.habitoId = habitoId
		this.fecha = fecha
		this.cumplido = cumplido
	}
}
