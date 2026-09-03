import { HabitoDTO } from "@/src/habitos/aplicacion/clases/dtos/habito.dto"

export class CrearHabitoUseCaseOutputDTO{
	constructor(
		readonly habito : HabitoDTO
	){
		this.habito = habito
	}
}
