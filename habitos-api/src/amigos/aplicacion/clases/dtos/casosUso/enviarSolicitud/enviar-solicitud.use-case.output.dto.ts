export class EnviarSolicitudUseCaseOutputDTO{
	constructor(
		readonly solicitudId : string,
		readonly nombre : string
	){
		this.solicitudId = solicitudId
		this.nombre = nombre
	}
}
