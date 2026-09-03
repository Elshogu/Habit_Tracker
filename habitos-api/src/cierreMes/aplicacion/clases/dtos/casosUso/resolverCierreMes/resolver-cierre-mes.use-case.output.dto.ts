import { HabitoDTO } from "@/src/habitos/aplicacion/clases/dtos/habito.dto"

export class ResolverCierreMesUseCaseOutputDTO{
	constructor(
		readonly mesVigente : string,
		readonly obligatorios : readonly HabitoDTO[]
	){
		this.mesVigente = mesVigente
		this.obligatorios = obligatorios
	}
}
