import { LONGITUD_MAXIMA_NOMBRE } from "@/src/habitos/dominio/constantes/habito.consts"
import {
	IsBoolean,
	IsNotEmpty,
	IsOptional,
	IsString,
	MaxLength
} from "class-validator"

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

	// null borra el recordatorio; ausente lo deja como estaba.
	@IsOptional()
	@IsString()
	readonly recordatorio ?: string | null

	constructor(
		nombre : string,
		icono : string,
		color : string,
		privado ?: boolean,
		recordatorio ?: string | null
	){
		this.nombre = nombre
		this.icono = icono
		this.color = color
		this.privado = privado
		this.recordatorio = recordatorio
	}
}
