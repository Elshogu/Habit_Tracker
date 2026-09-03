import { CustomAppEx } from "@/shared/aplicacion/clases/excepciones/custom.app.ex"
import { RefrescarSesionUseCaseInputDTO } from "@/src/auth/aplicacion/clases/dtos/casosUso/refrescarSesion/refrescar-sesion.use-case.input.dto"
import { RefrescarSesionUseCaseOutputDTO } from "@/src/auth/aplicacion/clases/dtos/casosUso/refrescarSesion/refrescar-sesion.use-case.output.dto"
import { AutenticacionAppEx } from "@/src/auth/aplicacion/clases/excepciones/autenticacion.app.ex"
import { IRefrescarSesionUseCase } from "@/src/auth/aplicacion/interfaces/casosUso/refrescar-sesion.use-case.interface"
import { IAuthService } from "@/src/auth/aplicacion/interfaces/servicios/auth.service.interface"
import { Inject } from "@nestjs/common"

export class RefrescarSesionUseCase implements IRefrescarSesionUseCase{
	constructor(
		@Inject("IAuthService")
			private authService : IAuthService
	){}

	async execute(
		input : RefrescarSesionUseCaseInputDTO
	) : Promise<RefrescarSesionUseCaseOutputDTO>{
		try{
			const usuarioLogged = await this.authService.Refrescar(
				input.refreshToken,
				input.dispositivo
			)

			return new RefrescarSesionUseCaseOutputDTO(usuarioLogged)
		}catch(error){
			console.error("RefrescarSesionUseCase: ", error)

			if(error instanceof CustomAppEx){ throw error }

			throw new AutenticacionAppEx("No se pudo refrescar la sesión")
		}
	}
}
