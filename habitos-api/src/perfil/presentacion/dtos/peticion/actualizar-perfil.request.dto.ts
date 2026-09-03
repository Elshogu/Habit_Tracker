import {
	LONGITUD_MAXIMA_FOTO,
	LONGITUD_MAXIMA_NOMBRE_PERFIL
} from "@/src/perfil/dominio/constantes/perfil.consts"
import { IsNotEmpty, IsOptional, IsString, MaxLength } from "class-validator"

export class ActualizarPerfilRequestDTO{
	@IsNotEmpty()
	@IsString()
	@MaxLength(LONGITUD_MAXIMA_NOMBRE_PERFIL)
	readonly nombre : string

	@IsOptional()
	@IsString()
	@MaxLength(LONGITUD_MAXIMA_FOTO)
	readonly fotoUrl : string

	constructor(
		nombre : string,
		fotoUrl : string
	){
		this.nombre = nombre
		this.fotoUrl = fotoUrl
	}
}
