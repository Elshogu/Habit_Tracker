export class IniciarSesionGoogleUseCaseInputDTO{
	constructor(
		readonly idToken : string,
		readonly dispositivo : string
	){
		this.idToken = idToken
		this.dispositivo = dispositivo
	}
}
