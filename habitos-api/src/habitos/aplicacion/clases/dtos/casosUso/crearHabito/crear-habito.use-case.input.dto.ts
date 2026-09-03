export class CrearHabitoUseCaseInputDTO{
	constructor(
		readonly usuarioId : string,
		readonly nombre : string,
		readonly icono : string,
		readonly color : string
	){
		this.usuarioId = usuarioId
		this.nombre = nombre
		this.icono = icono
		this.color = color
	}
}
