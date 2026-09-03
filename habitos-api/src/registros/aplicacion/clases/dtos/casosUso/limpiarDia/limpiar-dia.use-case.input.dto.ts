export class LimpiarDiaUseCaseInputDTO{
	constructor(
		readonly usuarioId : string,
		readonly habitoId : string,
		readonly fecha : string
	){
		this.usuarioId = usuarioId
		this.habitoId = habitoId
		this.fecha = fecha
	}
}
