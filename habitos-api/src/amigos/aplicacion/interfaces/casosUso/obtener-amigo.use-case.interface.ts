import { IUseCase } from "@/shared/aplicacion/interfaces/use-case.interface"
import { ObtenerAmigoUseCaseInputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/obtenerAmigo/obtener-amigo.use-case.input.dto"
import { ObtenerAmigoUseCaseOutputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/obtenerAmigo/obtener-amigo.use-case.output.dto"

export interface IObtenerAmigoUseCase extends IUseCase<
	ObtenerAmigoUseCaseInputDTO,
	ObtenerAmigoUseCaseOutputDTO
>{}
