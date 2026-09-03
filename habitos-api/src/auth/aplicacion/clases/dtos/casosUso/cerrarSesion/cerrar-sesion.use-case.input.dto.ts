export class CerrarSesionUseCaseInputDTO{
	constructor(
		readonly refreshToken : string
	){
		this.refreshToken = refreshToken
	}
}
