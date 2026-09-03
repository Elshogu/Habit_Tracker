export class MarcarDiaUseCaseOutputDTO{
	constructor(
		readonly fecha : string,
		readonly cumplido : boolean,
		readonly rachaActual : number,
		readonly mejorRacha : number,
		readonly emblemasNuevos : readonly string[]
	){
		this.fecha = fecha
		this.cumplido = cumplido
		this.rachaActual = rachaActual
		this.mejorRacha = mejorRacha
		this.emblemasNuevos = emblemasNuevos
	}
}
