import { CustomInfraEx } from "@/shared/infraestructura/clases/excepciones/custom.infra.ex"

export class AuthServiceInfraEx extends CustomInfraEx{
	constructor(
		msg : string = "Falló el servicio de autenticación"
	){
		super(
			msg,
			"AuthServiceInfraEx"
		)
	}
}
