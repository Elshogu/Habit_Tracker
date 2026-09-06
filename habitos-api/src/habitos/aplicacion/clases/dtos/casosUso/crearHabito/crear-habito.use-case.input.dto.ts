export class CrearHabitoUseCaseInputDTO{
	constructor(
		readonly usuarioId : string,
		readonly nombre : string,
		readonly icono : string,
		readonly color : string,
		readonly privado : boolean,
		readonly recordatorio : string | null
	){
		this.usuarioId = usuarioId
		this.nombre = nombre
		this.icono = icono
		this.color = color
		this.privado = privado
		this.recordatorio = recordatorio
	}
}
