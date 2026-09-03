import { CustomAppEx } from "@/shared/aplicacion/clases/excepciones/custom.app.ex"

export class HabitoAppEx extends CustomAppEx{
	constructor(
		msg : string = "No se pudo completar la operación sobre el hábito"
	){
		super(
			msg,
			"HabitoAppEx"
		)
	}
}
