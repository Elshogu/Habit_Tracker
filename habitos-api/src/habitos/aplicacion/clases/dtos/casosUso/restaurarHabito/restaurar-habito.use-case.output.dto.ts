import { HabitoDTO } from "@/src/habitos/aplicacion/clases/dtos/habito.dto"

export class RestaurarHabitoUseCaseOutputDTO{
	constructor(readonly habito : HabitoDTO){
		this.habito = habito
	}
}
