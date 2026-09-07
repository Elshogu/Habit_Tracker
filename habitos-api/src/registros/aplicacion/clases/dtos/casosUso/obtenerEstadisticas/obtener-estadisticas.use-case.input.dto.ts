export class ObtenerEstadisticasUseCaseInputDTO{
	constructor(
		readonly usuarioId : string,
		readonly meses : number
	){
		this.usuarioId = usuarioId
		this.meses = meses
	}
}
