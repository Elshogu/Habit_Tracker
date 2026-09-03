import { CustomInfraEx } from "@/shared/infraestructura/clases/excepciones/custom.infra.ex"

export default class MongoOperacionFailedInfraEx extends CustomInfraEx{
	constructor(
		msg : string = "Falló la operación contra MongoDB"
	){
		super(
			msg,
			"MongoOperacionFailedInfraEx"
		)
	}
}
