import { IsNotEmpty, IsString } from "class-validator"

export class CerrarSesionRequestDTO{
	@IsNotEmpty()
	@IsString()
	readonly refreshToken : string

	constructor(
		refreshToken : string
	){
		this.refreshToken = refreshToken
	}
}
