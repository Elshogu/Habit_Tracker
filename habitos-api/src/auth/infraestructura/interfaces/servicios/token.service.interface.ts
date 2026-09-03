export interface ITokenService{
	FirmarAcceso(usuarioId : string, correo : string) : Promise<string>
	VerificarAcceso(accessToken : string) : Promise<{ sub : string, correo : string }>
	GenerarRefresh() : string
	HashRefresh(refreshToken : string) : string
	FechaExpiracionRefresh() : Date
}
