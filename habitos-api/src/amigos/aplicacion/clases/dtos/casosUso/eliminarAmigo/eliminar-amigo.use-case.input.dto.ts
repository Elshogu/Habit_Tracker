export class EliminarAmigoUseCaseInputDTO{
	constructor(
		readonly usuarioId : string,
		readonly amistadId : string
	){
		this.usuarioId = usuarioId
		this.amistadId = amistadId
	}
}
