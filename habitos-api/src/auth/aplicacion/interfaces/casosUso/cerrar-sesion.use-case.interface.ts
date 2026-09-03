import { IUseCase } from "@/shared/aplicacion/interfaces/use-case.interface"
import { CerrarSesionUseCaseInputDTO } from "@/src/auth/aplicacion/clases/dtos/casosUso/cerrarSesion/cerrar-sesion.use-case.input.dto"

export interface ICerrarSesionUseCase extends IUseCase<CerrarSesionUseCaseInputDTO, void>{}
