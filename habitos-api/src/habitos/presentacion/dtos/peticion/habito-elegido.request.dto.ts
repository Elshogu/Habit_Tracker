import { LONGITUD_MAXIMA_NOMBRE } from "@/src/habitos/dominio/constantes/habito.consts"
import { Frecuencia } from "@/src/habitos/dominio/clases/frecuencia-habito"
import {
	IsBoolean,
	IsNotEmpty,
	IsObject,
	IsOptional,
	IsString,
	MaxLength
} from "class-validator"

export class HabitoElegidoRequestDTO{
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

	// Los tres opcionales llegan desde alpha 1.18.0. Antes el onboarding solo
	// dejaba nombre, icono y color, y habia que entrar a editar cada habito
	// recien creado para ponerle frecuencia o recordatorio.
	@IsOptional()
	@IsBoolean()
	readonly privado ?: boolean

	@IsOptional()
	@IsString()
	readonly recordatorio ?: string | null

	// Objeto libre a proposito: la forma la valida el dominio, que es donde
	// vive la regla de que modo admite que campos.
	@IsOptional()
	@IsObject()
	readonly frecuencia ?: Frecuencia

	constructor(
		nombre : string,
		icono : string,
		color : string,
		privado ?: boolean,
		recordatorio ?: string | null,
		frecuencia ?: Frecuencia
	){
		this.nombre = nombre
		this.icono = icono
		this.color = color
		this.privado = privado
		this.recordatorio = recordatorio
		this.frecuencia = frecuencia
	}
}
