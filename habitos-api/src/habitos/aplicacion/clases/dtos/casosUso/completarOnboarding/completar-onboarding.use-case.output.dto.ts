import { HabitoDTO } from "@/src/habitos/aplicacion/clases/dtos/habito.dto"

export class CompletarOnboardingUseCaseOutputDTO{
	constructor(
		readonly habitos : readonly HabitoDTO[],
		readonly mesVigente : string
	){
		this.habitos = habitos
		this.mesVigente = mesVigente
	}
}
