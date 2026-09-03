import { CustomAppEx } from "@/shared/aplicacion/clases/excepciones/custom.app.ex"
import { IniciarSesionGoogleUseCaseInputDTO } from "@/src/auth/aplicacion/clases/dtos/casosUso/iniciarSesionGoogle/iniciar-sesion-google.use-case.input.dto"
import { IniciarSesionGoogleUseCaseOutputDTO } from "@/src/auth/aplicacion/clases/dtos/casosUso/iniciarSesionGoogle/iniciar-sesion-google.use-case.output.dto"
import { LoginAppEx } from "@/src/auth/aplicacion/clases/excepciones/login.app.ex"
import { IIniciarSesionGoogleUseCase } from "@/src/auth/aplicacion/interfaces/casosUso/iniciar-sesion-google.use-case.interface"
import { IAuthService } from "@/src/auth/aplicacion/interfaces/servicios/auth.service.interface"
import { Inject } from "@nestjs/common"

export class IniciarSesionGoogleUseCase implements IIniciarSesionGoogleUseCase{
	constructor(
		@Inject("IAuthService")
			private authService : IAuthService
	){}

	async execute(
		input : IniciarSesionGoogleUseCaseInputDTO
	) : Promise<IniciarSesionGoogleUseCaseOutputDTO>{
		try{
			const usuarioLogged = await this.authService.Login(input.idToken, input.dispositivo)

			if(!usuarioLogged){ throw new LoginAppEx("No se realizó el login") }

			return new IniciarSesionGoogleUseCaseOutputDTO(usuarioLogged)
		}catch(error){
			console.error("IniciarSesionGoogleUseCase: ", error)

			if(error instanceof CustomAppEx){ throw error }

			throw new LoginAppEx()
		}
	}
}
