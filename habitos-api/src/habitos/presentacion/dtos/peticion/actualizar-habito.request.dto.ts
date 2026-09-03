import { LONGITUD_MAXIMA_NOMBRE } from "@/src/habitos/dominio/constantes/habito.consts"
import { IsNotEmpty, IsString, MaxLength } from "class-validator"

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

	constructor(
		nombre : string,
		icono : string,
		color : string
	){
		this.nombre = nombre
		this.icono = icono
		this.color = color
	}
}
