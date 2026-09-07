import { IUseCase } from "@/shared/aplicacion/interfaces/use-case.interface"
import { ListarToquesUseCaseInputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/listarToques/listar-toques.use-case.input.dto"
import { ListarToquesUseCaseOutputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/listarToques/listar-toques.use-case.output.dto"

export interface IListarToquesUseCase extends IUseCase<
	ListarToquesUseCaseInputDTO,
	ListarToquesUseCaseOutputDTO
>{}
