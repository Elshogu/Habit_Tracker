export class ActualizarHabitoUseCaseInputDTO{
	constructor(
		readonly usuarioId : string,
		readonly habitoId : string,
		readonly nombre : string,
		readonly icono : string,
		readonly color : string,
		readonly privado : boolean | undefined
	){
		this.usuarioId = usuarioId
		this.habitoId = habitoId
		this.nombre = nombre
		this.icono = icono
		this.color = color
		this.privado = privado
	}
}
