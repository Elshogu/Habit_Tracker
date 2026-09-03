import { CustomAppEx } from "@/shared/aplicacion/clases/excepciones/custom.app.ex"

export class PerfilAppEx extends CustomAppEx{
	constructor(
		msg : string = "No se pudo actualizar el perfil"
	){
		super(
			msg,
			"PerfilAppEx"
		)
	}
}
