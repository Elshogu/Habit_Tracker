import { CustomAppEx } from "@/shared/aplicacion/clases/excepciones/custom.app.ex"

export class AmigosAppEx extends CustomAppEx{
	constructor(
		msg : string = "No se pudo completar la operación de amigos"
	){
		super(
			msg,
			"AmigosAppEx"
		)
	}
}
