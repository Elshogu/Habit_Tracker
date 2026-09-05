export class ResponderSolicitudUseCaseInputDTO{
	constructor(
		readonly usuarioId : string,
		readonly solicitudId : string,
		readonly aceptar : boolean
	){
		this.usuarioId = usuarioId
		this.solicitudId = solicitudId
		this.aceptar = aceptar
	}
}
