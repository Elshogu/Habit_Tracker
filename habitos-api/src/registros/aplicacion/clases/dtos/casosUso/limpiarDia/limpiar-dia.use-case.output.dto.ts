export class LimpiarDiaUseCaseOutputDTO{
	constructor(
		readonly fecha : string,
		readonly rachaActual : number
	){
		this.fecha = fecha
		this.rachaActual = rachaActual
	}
}
