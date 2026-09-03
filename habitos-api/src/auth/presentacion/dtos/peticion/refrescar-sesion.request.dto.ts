import { IsNotEmpty, IsOptional, IsString, MaxLength } from "class-validator"

export class RefrescarSesionRequestDTO{
	@IsNotEmpty()
	@IsString()
	readonly refreshToken : string

	@IsOptional()
	@IsString()
	@MaxLength(80)
	readonly dispositivo : string

	constructor(
		refreshToken : string,
		dispositivo : string
	){
		this.refreshToken = refreshToken
		this.dispositivo = dispositivo
	}
}
