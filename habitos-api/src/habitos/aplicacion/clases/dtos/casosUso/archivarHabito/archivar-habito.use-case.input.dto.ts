export class ArchivarHabitoUseCaseInputDTO{
	constructor(
		readonly usuarioId : string,
		readonly habitoId : string
	){
		this.usuarioId = usuarioId
		this.habitoId = habitoId
	}
}
