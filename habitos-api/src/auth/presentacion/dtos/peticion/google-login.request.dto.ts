import { IsNotEmpty, IsOptional, IsString, MaxLength } from "class-validator"

export class GoogleLoginRequestDTO{
	@IsNotEmpty()
	@IsString()
	readonly idToken : string

	@IsOptional()
	@IsString()
	@MaxLength(80)
	readonly dispositivo : string

	constructor(
		idToken : string,
		dispositivo : string
	){
		this.idToken = idToken
		this.dispositivo = dispositivo
	}
}
