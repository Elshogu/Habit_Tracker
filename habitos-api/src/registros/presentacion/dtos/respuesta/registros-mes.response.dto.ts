export class DiaMarcadoResponseDTO{
	constructor(
		readonly fecha : string,
		readonly cumplido : boolean
	){
		this.fecha = fecha
		this.cumplido = cumplido
	}
}

export class RegistrosMesResponseDTO{
	constructor(
		readonly habitoId : string,
		readonly mes : string,
		readonly diasDelMes : number,
		readonly dias : readonly DiaMarcadoResponseDTO[],
		readonly rachaActual : number,
		readonly mejorRacha : number,
		// Días de este mes que el comodín salvó. En el modo "N por semana" lo
		// que se perdona es la semana entera, así que aquí llega su lunes.
		readonly diasGracia : readonly string[],
		readonly comodinDisponible : boolean
	){
		this.habitoId = habitoId
		this.mes = mes
		this.diasDelMes = diasDelMes
		this.dias = dias
		this.rachaActual = rachaActual
		this.mejorRacha = mejorRacha
		this.diasGracia = diasGracia
		this.comodinDisponible = comodinDisponible
	}
}
