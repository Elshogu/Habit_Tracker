export class HabitoResponseDTO{
	constructor(
		readonly id : string,
		readonly nombre : string,
		readonly icono : string,
		readonly color : string,
		readonly tipo : string,
		readonly mesAsignado : string | null,
		readonly orden : number,
		readonly privado : boolean
	){
		this.id = id
		this.nombre = nombre
		this.icono = icono
		this.color = color
		this.tipo = tipo
		this.mesAsignado = mesAsignado
		this.orden = orden
		this.privado = privado
	}
}
