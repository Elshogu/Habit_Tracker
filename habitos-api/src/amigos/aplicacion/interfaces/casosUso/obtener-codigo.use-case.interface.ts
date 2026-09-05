import { IUseCase } from "@/shared/aplicacion/interfaces/use-case.interface"
import { ObtenerCodigoUseCaseInputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/obtenerCodigo/obtener-codigo.use-case.input.dto"
import { ObtenerCodigoUseCaseOutputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/obtenerCodigo/obtener-codigo.use-case.output.dto"

export interface IObtenerCodigoUseCase extends IUseCase<
	ObtenerCodigoUseCaseInputDTO,
	ObtenerCodigoUseCaseOutputDTO
>{}
