export class EnviarSolicitudUseCaseInputDTO{
	constructor(
		readonly usuarioId : string,
		readonly codigo : string
	){
		this.usuarioId = usuarioId
		this.codigo = codigo
	}
}
