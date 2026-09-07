export class MarcarDiaUseCaseOutputDTO{
	constructor(
		readonly fecha : string,
		readonly cumplido : boolean,
		readonly rachaActual : number,
		readonly mejorRacha : number,
		readonly emblemasNuevos : readonly string[],
		// Días del mes de `fecha` que el comodín salvó. La espiral los pinta
		// aparte para que un hueco que no rompió la racha no parezca un error.
		readonly diasGracia : readonly string[],
		/** El comodín de ese mes sigue sin gastar. */
		readonly comodinDisponible : boolean
	){
		this.fecha = fecha
		this.cumplido = cumplido
		this.rachaActual = rachaActual
		this.mejorRacha = mejorRacha
		this.emblemasNuevos = emblemasNuevos
		this.diasGracia = diasGracia
		this.comodinDisponible = comodinDisponible
	}
}
