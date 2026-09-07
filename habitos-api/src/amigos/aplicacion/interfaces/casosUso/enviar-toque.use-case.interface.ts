import { IUseCase } from "@/shared/aplicacion/interfaces/use-case.interface"
import { EnviarToqueUseCaseInputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/enviarToque/enviar-toque.use-case.input.dto"
import { EnviarToqueUseCaseOutputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/enviarToque/enviar-toque.use-case.output.dto"

export interface IEnviarToqueUseCase extends IUseCase<
	EnviarToqueUseCaseInputDTO,
	EnviarToqueUseCaseOutputDTO
>{}
