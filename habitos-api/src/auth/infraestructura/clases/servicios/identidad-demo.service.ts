import appConfig from "@/shared/infraestructura/config/app-config"
import { IdentidadDTO } from "@/src/auth/infraestructura/clases/dtos/servicios/identidad.dto"
import { AuthServiceInfraEx } from "@/src/auth/infraestructura/clases/excepciones/servicios/auth.service.infra.ex"
import { IIdentidadService } from "@/src/auth/infraestructura/interfaces/servicios/identidad.service.interface"
import { Injectable } from "@nestjs/common"

/**
 * Identidad falsa para desarrollar la app sin credenciales de Google Cloud.
 *
 * Acepta cualquier cadena como "idToken" y la usa de identificador, así se
 * pueden simular varios usuarios mandando cadenas distintas. Se niega a
 * arrancar con APP_ENV=prod: es la única barrera que impide subirlo por error.
*/
@Injectable()
export class IdentidadDemoService implements IIdentidadService{
	constructor(){
		if(appConfig.app.env === "prod"){
			throw new AuthServiceInfraEx(
				"AUTH_PROVEEDOR=demo no se puede usar con APP_ENV=prod"
			)
		}
	}

	async Verificar(idToken : string) : Promise<IdentidadDTO>{
		const semilla = (idToken || "demo").slice(0, 40).replace(/[^a-zA-Z0-9]/g, "") || "demo"

		return new IdentidadDTO(
			`demo-${semilla}`,
			`${semilla.toLowerCase()}@demo.local`,
			"Usuario Demo",
			""
		)
	}
}
