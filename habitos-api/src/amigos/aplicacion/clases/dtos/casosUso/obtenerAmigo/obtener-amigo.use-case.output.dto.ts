import { DetalleAmigoDTO } from "@/src/amigos/aplicacion/clases/dtos/detalle-amigo.dto"

export class ObtenerAmigoUseCaseOutputDTO{
	constructor(readonly amigo : DetalleAmigoDTO){
		this.amigo = amigo
	}
}
