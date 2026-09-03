export class HabitoVencidoResponseDTO{
	constructor(
		readonly id : string,
		readonly nombre : string,
		readonly icono : string,
		readonly color : string,
		readonly diasCumplidos : number,
		readonly diasDelMes : number
	){
		this.id = id
		this.nombre = nombre
		this.icono = icono
		this.color = color
		this.diasCumplidos = diasCumplidos
		this.diasDelMes = diasDelMes
	}
}

export class EstadoCierreMesResponseDTO{
	constructor(
		readonly pendiente : boolean,
		readonly mesVencido : string,
		readonly mesNuevo : string,
		readonly habitosVencidos : readonly HabitoVencidoResponseDTO[]
	){
		this.pendiente = pendiente
		this.mesVencido = mesVencido
		this.mesNuevo = mesNuevo
		this.habitosVencidos = habitosVencidos
	}
}
