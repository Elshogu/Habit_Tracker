import { CustomAppEx } from "@/shared/aplicacion/clases/excepciones/custom.app.ex"

export class CierreMesAppEx extends CustomAppEx{
	constructor(
		msg : string = "No se pudo cerrar el mes"
	){
		super(
			msg,
			"CierreMesAppEx"
		)
	}
}
