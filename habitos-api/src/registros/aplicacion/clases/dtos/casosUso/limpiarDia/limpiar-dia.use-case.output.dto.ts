export class LimpiarDiaUseCaseOutputDTO{
	constructor(
		readonly fecha : string,
		readonly rachaActual : number,
		// Días del mes de `fecha` que el comodín salvó tras quitar la marca:
		// limpiar un día puede crear el hueco que el comodín pasa a cubrir.
		readonly diasGracia : readonly string[]
	){
		this.fecha = fecha
		this.rachaActual = rachaActual
		this.diasGracia = diasGracia
	}
}
