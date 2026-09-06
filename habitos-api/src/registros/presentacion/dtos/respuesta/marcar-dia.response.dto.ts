export class MarcarDiaResponseDTO{
	constructor(
		readonly fecha : string,
		readonly cumplido : boolean,
		readonly rachaActual : number,
		readonly mejorRacha : number,
		readonly emblemasNuevos : readonly string[],
		readonly diasGracia : readonly string[]
	){
		this.fecha = fecha
		this.cumplido = cumplido
		this.rachaActual = rachaActual
		this.mejorRacha = mejorRacha
		this.emblemasNuevos = emblemasNuevos
		this.diasGracia = diasGracia
	}
}
