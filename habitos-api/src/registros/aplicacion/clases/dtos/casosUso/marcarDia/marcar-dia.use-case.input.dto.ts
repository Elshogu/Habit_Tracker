export class MarcarDiaUseCaseInputDTO{
	constructor(
		readonly usuarioId : string,
		readonly habitoId : string,
		readonly fecha : string,
		readonly cumplido : boolean
	){
		this.usuarioId = usuarioId
		this.habitoId = habitoId
		this.fecha = fecha
		this.cumplido = cumplido
	}
}
