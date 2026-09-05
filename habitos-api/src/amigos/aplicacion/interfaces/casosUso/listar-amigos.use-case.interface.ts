import { IUseCase } from "@/shared/aplicacion/interfaces/use-case.interface"
import { ListarAmigosUseCaseInputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/listarAmigos/listar-amigos.use-case.input.dto"
import { ListarAmigosUseCaseOutputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/listarAmigos/listar-amigos.use-case.output.dto"

export interface IListarAmigosUseCase extends IUseCase<
	ListarAmigosUseCaseInputDTO,
	ListarAmigosUseCaseOutputDTO
>{}
