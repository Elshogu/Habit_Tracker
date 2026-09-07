export class EstadisticaHabitoResponseDTO{
	constructor(
		readonly habitoId : string,
		readonly nombre : string,
		readonly icono : string,
		readonly color : string,
		readonly privado : boolean,
		readonly cumplidos : number,
		readonly fallados : number,
		readonly queTocaban : number,
		readonly porcentaje : number,
		readonly rachaActual : number,
		readonly mejorRacha : number
	){
		this.habitoId = habitoId
		this.nombre = nombre
		this.icono = icono
		this.color = color
		this.privado = privado
		this.cumplidos = cumplidos
		this.fallados = fallados
		this.queTocaban = queTocaban
		this.porcentaje = porcentaje
		this.rachaActual = rachaActual
		this.mejorRacha = mejorRacha
	}
}

export class EstadisticaMesResponseDTO{
	constructor(
		readonly mes : string,
		readonly cumplidos : number,
		readonly fallados : number,
		readonly queTocaban : number,
		readonly porcentaje : number
	){
		this.mes = mes
		this.cumplidos = cumplidos
		this.fallados = fallados
		this.queTocaban = queTocaban
		this.porcentaje = porcentaje
	}
}

export class EstadisticasResponseDTO{
	constructor(
		readonly desde : string,
		readonly habitos : readonly EstadisticaHabitoResponseDTO[],
		readonly meses : readonly EstadisticaMesResponseDTO[],
		readonly totalCumplidos : number,
		readonly totalFallados : number,
		readonly mejorRachaGlobal : number
	){
		this.desde = desde
		this.habitos = habitos
		this.meses = meses
		this.totalCumplidos = totalCumplidos
		this.totalFallados = totalFallados
		this.mejorRachaGlobal = mejorRachaGlobal
	}
}
