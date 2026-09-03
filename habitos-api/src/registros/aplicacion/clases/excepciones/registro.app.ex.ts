import { CustomAppEx } from "@/shared/aplicacion/clases/excepciones/custom.app.ex"

export class RegistroAppEx extends CustomAppEx{
	constructor(
		msg : string = "No se pudo guardar la marca del día"
	){
		super(
			msg,
			"RegistroAppEx"
		)
	}
}
