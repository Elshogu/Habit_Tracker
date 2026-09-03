import { IUseCase } from "@/shared/aplicacion/interfaces/use-case.interface"
import { ActualizarPerfilUseCaseInputDTO } from "@/src/perfil/aplicacion/clases/dtos/casosUso/actualizarPerfil/actualizar-perfil.use-case.input.dto"
import { ActualizarPerfilUseCaseOutputDTO } from "@/src/perfil/aplicacion/clases/dtos/casosUso/actualizarPerfil/actualizar-perfil.use-case.output.dto"

export interface IActualizarPerfilUseCase extends IUseCase<
	ActualizarPerfilUseCaseInputDTO,
	ActualizarPerfilUseCaseOutputDTO
>{}
