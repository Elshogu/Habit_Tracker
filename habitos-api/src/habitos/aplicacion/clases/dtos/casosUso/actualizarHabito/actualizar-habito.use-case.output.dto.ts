import { HabitoDTO } from "@/src/habitos/aplicacion/clases/dtos/habito.dto"

export class ActualizarHabitoUseCaseOutputDTO{
	constructor(
		readonly habito : HabitoDTO
	){
		this.habito = habito
	}
}
