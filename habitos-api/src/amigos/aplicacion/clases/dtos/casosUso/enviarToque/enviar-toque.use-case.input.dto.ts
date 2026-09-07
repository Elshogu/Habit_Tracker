import { TipoToque } from "@/src/amigos/dominio/enums/toque.enums"

export class EnviarToqueUseCaseInputDTO{
	constructor(
		readonly usuarioId : string,
		readonly amistadId : string,
		readonly tipo : TipoToque
	){
		this.usuarioId = usuarioId
		this.amistadId = amistadId
		this.tipo = tipo
	}
}
