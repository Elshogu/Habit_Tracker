import { IsBoolean, IsNotEmpty } from "class-validator"

export class ResponderSolicitudRequestDTO{
	@IsNotEmpty()
	@IsBoolean()
	readonly aceptar : boolean

	constructor(aceptar : boolean){
		this.aceptar = aceptar
	}
}
