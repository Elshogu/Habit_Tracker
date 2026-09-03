import { CustomInfraEx } from "@/shared/infraestructura/clases/excepciones/custom.infra.ex"

export default class MongoConsultaFailedInfraEx extends CustomInfraEx{
	constructor(
		msg : string = "Falló la consulta a MongoDB"
	){
		super(
			msg,
			"MongoConsultaFailedInfraEx"
		)
	}
}
