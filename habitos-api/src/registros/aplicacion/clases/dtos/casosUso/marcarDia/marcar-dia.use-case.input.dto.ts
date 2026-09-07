export class MarcarDiaUseCaseInputDTO{
	constructor(
		readonly usuarioId : string,
		readonly habitoId : string,
		readonly fecha : string,
		readonly cumplido : boolean,
		/** Gastar el comodín del mes para que este fallo no rompa la racha. */
		readonly usarComodin : boolean = false
	){
		this.usuarioId = usuarioId
		this.habitoId = habitoId
		this.fecha = fecha
		this.cumplido = cumplido
		this.usarComodin = usarComodin
	}
}
