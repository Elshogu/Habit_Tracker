import { LONGITUD_MAXIMA_NOMBRE } from "@/src/habitos/dominio/constantes/habito.consts"
import { IsBoolean, IsNotEmpty, IsOptional, IsString, MaxLength } from "class-validator"

export class ActualizarHabitoRequestDTO{
	@IsNotEmpty()
	@IsString()
	@MaxLength(LONGITUD_MAXIMA_NOMBRE)
	readonly nombre : string

	@IsNotEmpty()
	@IsString()
	readonly icono : string

	@IsNotEmpty()
	@IsString()
	readonly color : string

	@IsOptional()
	@IsBoolean()
	readonly privado ?: boolean

	constructor(
		nombre : string,
		icono : string,
		color : string,
		privado ?: boolean
	){
		this.nombre = nombre
		this.icono = icono
		this.color = color
		this.privado = privado
	}
}
