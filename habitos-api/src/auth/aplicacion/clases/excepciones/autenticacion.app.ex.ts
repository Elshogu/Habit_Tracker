import { CustomAppEx } from "@/shared/aplicacion/clases/excepciones/custom.app.ex"

export class AutenticacionAppEx extends CustomAppEx{
	constructor(
		msg : string = "No se pudo autenticar al usuario"
	){
		super(
			msg,
			"AutenticacionAppEx"
		)
	}
}
