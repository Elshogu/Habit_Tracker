import { TipoToque } from "@/src/amigos/dominio/enums/toque.enums"
import { IsEnum, IsNotEmpty } from "class-validator"

export class EnviarToqueRequestDTO{
	// IsEnum y no IsString: el tipo acaba en un documento de Mongo, y aceptar
	// texto libre metería en la base lo que el cliente quisiera.
	@IsNotEmpty()
	@IsEnum(TipoToque, { message : "Ese tipo de toque no existe" })
	readonly tipo : TipoToque

	constructor(tipo : TipoToque){
		this.tipo = tipo
	}
}
