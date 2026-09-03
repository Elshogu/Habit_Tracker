import { CustomAppEx } from "@/shared/aplicacion/clases/excepciones/custom.app.ex"
import { CerrarSesionUseCaseInputDTO } from "@/src/auth/aplicacion/clases/dtos/casosUso/cerrarSesion/cerrar-sesion.use-case.input.dto"
import { AutenticacionAppEx } from "@/src/auth/aplicacion/clases/excepciones/autenticacion.app.ex"
import { ICerrarSesionUseCase } from "@/src/auth/aplicacion/interfaces/casosUso/cerrar-sesion.use-case.interface"
import { IAuthService } from "@/src/auth/aplicacion/interfaces/servicios/auth.service.interface"
import { Inject } from "@nestjs/common"

export class CerrarSesionUseCase implements ICerrarSesionUseCase{
	constructor(
		@Inject("IAuthService")
			private authService : IAuthService
	){}

	async execute(input : CerrarSesionUseCaseInputDTO) : Promise<void>{
		try{
			await this.authService.CerrarSesion(input.refreshToken)
		}catch(error){
			console.error("CerrarSesionUseCase: ", error)

			if(error instanceof CustomAppEx){ throw error }

			throw new AutenticacionAppEx("No se pudo cerrar la sesión")
		}
	}
}
