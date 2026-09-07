import { IUseCase } from "@/shared/aplicacion/interfaces/use-case.interface"
import { ObtenerEstadisticasUseCaseInputDTO } from "@/src/registros/aplicacion/clases/dtos/casosUso/obtenerEstadisticas/obtener-estadisticas.use-case.input.dto"
import { ObtenerEstadisticasUseCaseOutputDTO } from "@/src/registros/aplicacion/clases/dtos/casosUso/obtenerEstadisticas/obtener-estadisticas.use-case.output.dto"

export interface IObtenerEstadisticasUseCase extends IUseCase<
	ObtenerEstadisticasUseCaseInputDTO,
	ObtenerEstadisticasUseCaseOutputDTO
>{}
