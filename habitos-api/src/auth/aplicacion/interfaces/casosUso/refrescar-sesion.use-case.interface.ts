import { IUseCase } from "@/shared/aplicacion/interfaces/use-case.interface"
import { RefrescarSesionUseCaseInputDTO } from "@/src/auth/aplicacion/clases/dtos/casosUso/refrescarSesion/refrescar-sesion.use-case.input.dto"
import { RefrescarSesionUseCaseOutputDTO } from "@/src/auth/aplicacion/clases/dtos/casosUso/refrescarSesion/refrescar-sesion.use-case.output.dto"

export interface IRefrescarSesionUseCase extends IUseCase<
	RefrescarSesionUseCaseInputDTO,
	RefrescarSesionUseCaseOutputDTO
>{}
