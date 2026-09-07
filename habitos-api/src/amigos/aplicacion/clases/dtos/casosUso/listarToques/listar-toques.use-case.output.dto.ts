import { ToqueDTO } from "@/src/amigos/aplicacion/clases/dtos/toque.dto"

export class ListarToquesUseCaseOutputDTO{
	constructor(
		readonly toques : readonly ToqueDTO[]
	){
		this.toques = toques
	}
}
