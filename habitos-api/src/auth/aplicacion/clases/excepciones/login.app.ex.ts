import { CustomAppEx } from "@/shared/aplicacion/clases/excepciones/custom.app.ex"

export class LoginAppEx extends CustomAppEx{
	constructor(
		msg : string = "No se realizó el inicio de sesión"
	){
		super(
			msg,
			"LoginAppEx"
		)
	}
}
