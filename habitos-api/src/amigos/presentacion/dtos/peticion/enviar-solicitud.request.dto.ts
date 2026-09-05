import { IsNotEmpty, IsString, MaxLength } from "class-validator"

export class EnviarSolicitudRequestDTO{
	@IsNotEmpty()
	@IsString()
	@MaxLength(32)
	readonly codigo : string

	constructor(codigo : string){
		this.codigo = codigo
	}
}
