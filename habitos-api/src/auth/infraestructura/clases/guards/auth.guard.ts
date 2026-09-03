import { IAuthService } from "@/src/auth/aplicacion/interfaces/servicios/auth.service.interface"
import { IS_PUBLIC_KEY } from "@/src/auth/infraestructura/decorators/public-autenticacion-guard.decorator"
import { CanActivate, ExecutionContext, Inject, Injectable, UnauthorizedException } from "@nestjs/common"
import { Reflector } from "@nestjs/core"
import { Request } from "express"

@Injectable()
export class AuthGuard implements CanActivate{
	constructor(
		@Inject("IAuthService")
			private authService : IAuthService,
		private reflector : Reflector
	){}

	private extractTokenFromHeader(request : Request) : string | undefined{
		const [type, token] = request.headers.authorization?.split(" ") ?? []
		return type === "Bearer" ? token : undefined
	}

	async canActivate(context : ExecutionContext) : Promise<boolean>{
		const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
			context.getHandler(),
			context.getClass(),
		])
		if(isPublic){
			return true
		}

		const request = context.switchToHttp().getRequest()
		const token = this.extractTokenFromHeader(request)

		if(!token){
			throw new UnauthorizedException("Sin autorización, falta el token")
		}

		try{
			const usuarioAutenticado = await this.authService.ValidarUsuario(token)

			// A diferencia de la plantilla de web_tickets, el identificador NO
			// se copia al body: el body lo controla el cliente y ValidationPipe
			// con forbidNonWhitelisted rechazaría el campo extra. Cada
			// controlador lo lee de request.user, que sólo escribe este guard.
			request.user = {
				usuarioId : usuarioAutenticado.usuarioId,
				correo : usuarioAutenticado.correo
			}
		}catch(error){
			console.error("Error validando el token", error)
			throw new UnauthorizedException("Token invalido")
		}

		return true
	}
}
