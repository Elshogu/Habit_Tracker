import { IUseCase } from "@/shared/aplicacion/interfaces/use-case.interface"
import { ActualizarHabitoUseCaseInputDTO } from "@/src/habitos/aplicacion/clases/dtos/casosUso/actualizarHabito/actualizar-habito.use-case.input.dto"
import { ActualizarHabitoUseCaseOutputDTO } from "@/src/habitos/aplicacion/clases/dtos/casosUso/actualizarHabito/actualizar-habito.use-case.output.dto"

export interface IActualizarHabitoUseCase extends IUseCase<
	ActualizarHabitoUseCaseInputDTO,
	ActualizarHabitoUseCaseOutputDTO
>{}
