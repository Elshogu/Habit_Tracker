export class ActualizarPerfilUseCaseInputDTO{
	constructor(
		readonly usuarioId : string,
		readonly nombre : string,
		readonly fotoUrl : string
	){
		this.usuarioId = usuarioId
		this.nombre = nombre
		this.fotoUrl = fotoUrl
	}
}
