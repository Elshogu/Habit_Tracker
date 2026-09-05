import { IUseCase } from "@/shared/aplicacion/interfaces/use-case.interface"
import { EliminarAmigoUseCaseInputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/eliminarAmigo/eliminar-amigo.use-case.input.dto"
import { EliminarAmigoUseCaseOutputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/eliminarAmigo/eliminar-amigo.use-case.output.dto"

export interface IEliminarAmigoUseCase extends IUseCase<
	EliminarAmigoUseCaseInputDTO,
	EliminarAmigoUseCaseOutputDTO
>{}
