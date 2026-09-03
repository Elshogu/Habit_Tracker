export class RefrescarSesionUseCaseInputDTO{
	constructor(
		readonly refreshToken : string,
		readonly dispositivo : string
	){
		this.refreshToken = refreshToken
		this.dispositivo = dispositivo
	}
}
