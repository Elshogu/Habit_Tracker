import { IUseCase } from "@/shared/aplicacion/interfaces/use-case.interface"
import { IniciarSesionGoogleUseCaseInputDTO } from "@/src/auth/aplicacion/clases/dtos/casosUso/iniciarSesionGoogle/iniciar-sesion-google.use-case.input.dto"
import { IniciarSesionGoogleUseCaseOutputDTO } from "@/src/auth/aplicacion/clases/dtos/casosUso/iniciarSesionGoogle/iniciar-sesion-google.use-case.output.dto"

export interface IIniciarSesionGoogleUseCase extends IUseCase<
	IniciarSesionGoogleUseCaseInputDTO,
	IniciarSesionGoogleUseCaseOutputDTO
>{}
