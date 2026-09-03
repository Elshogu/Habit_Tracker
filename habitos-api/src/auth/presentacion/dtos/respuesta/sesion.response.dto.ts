export class SesionResponseDTO{
	constructor(
		readonly usuarioId : string,
		readonly nombre : string,
		readonly correo : string,
		readonly fotoUrl : string,
		readonly accessToken : string,
		readonly refreshToken : string,
		readonly requiereOnboarding : boolean,
		readonly cierreMesPendiente : boolean
	){
		this.usuarioId = usuarioId
		this.nombre = nombre
		this.correo = correo
		this.fotoUrl = fotoUrl
		this.accessToken = accessToken
		this.refreshToken = refreshToken
		this.requiereOnboarding = requiereOnboarding
		this.cierreMesPendiente = cierreMesPendiente
	}
}
