import { IsNotEmpty, IsString, Matches } from "class-validator"

const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/

export class LimpiarDiaRequestDTO{
	@IsNotEmpty()
	@IsString()
	readonly habitoId : string

	@IsNotEmpty()
	@Matches(FORMATO_FECHA, { message : "La fecha debe venir como AAAA-MM-DD" })
	readonly fecha : string

	constructor(
		habitoId : string,
		fecha : string
	){
		this.habitoId = habitoId
		this.fecha = fecha
	}
}
