import appConfig from "@/shared/infraestructura/config/app-config"
import { IdentidadDTO } from "@/src/auth/infraestructura/clases/dtos/servicios/identidad.dto"
import { AuthServiceInfraEx } from "@/src/auth/infraestructura/clases/excepciones/servicios/auth.service.infra.ex"
import { IIdentidadService } from "@/src/auth/infraestructura/interfaces/servicios/identidad.service.interface"
import { Injectable } from "@nestjs/common"
import { OAuth2Client } from "google-auth-library"

/**
 * Verificación del id_token de Google.
 *
 * verifyIdToken comprueba la firma contra las llaves públicas de Google (que
 * la librería cachea y rota sola), el emisor, la expiración y que el "aud" sea
 * uno de nuestros client IDs. Sin ese último punto cualquiera podría entrar
 * con un token válido emitido para otra aplicación.
*/
@Injectable()
export class IdentidadGoogleService implements IIdentidadService{
	private cliente = new OAuth2Client()

	async Verificar(idToken : string) : Promise<IdentidadDTO>{
		if(appConfig.auth.googleClientIds.length === 0){
			throw new AuthServiceInfraEx(
				"Falta GOOGLE_CLIENT_IDS: sin client IDs no se puede validar el token de Google"
			)
		}

		try{
			const ticket = await this.cliente.verifyIdToken({
				idToken,
				audience : appConfig.auth.googleClientIds
			})

			const payload = ticket.getPayload()

			if(!payload?.sub){
				throw new AuthServiceInfraEx("El token de Google no trae identidad")
			}

			// Una cuenta sin correo verificado puede pertenecer a alguien más:
			// Google sólo garantiza el "sub".
			if(!payload.email || payload.email_verified !== true){
				throw new AuthServiceInfraEx("La cuenta de Google no tiene el correo verificado")
			}

			return new IdentidadDTO(
				payload.sub,
				payload.email,
				payload.name ?? payload.email,
				payload.picture ?? ""
			)
		}catch(error){
			console.error("IdentidadGoogleService: ", error)

			if(error instanceof AuthServiceInfraEx){ throw error }

			throw new AuthServiceInfraEx("El token de Google no es válido")
		}
	}
}
