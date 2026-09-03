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
		readonly mejorRacha : number
	){
		this.habitoId = habitoId
		this.mes = mes
		this.diasDelMes = diasDelMes
		this.dias = dias
		this.rachaActual = rachaActual
		this.mejorRacha = mejorRacha
	}
}
