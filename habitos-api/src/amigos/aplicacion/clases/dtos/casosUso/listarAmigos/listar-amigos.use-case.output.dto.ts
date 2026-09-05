import { AmigoDTO } from "@/src/amigos/aplicacion/clases/dtos/amigo.dto"
import { SolicitudDTO } from "@/src/amigos/aplicacion/clases/dtos/solicitud.dto"

export class ListarAmigosUseCaseOutputDTO{
	constructor(
		readonly amigos : readonly AmigoDTO[],
		readonly solicitudes : readonly SolicitudDTO[]
	){
		this.amigos = amigos
		this.solicitudes = solicitudes
	}
}
