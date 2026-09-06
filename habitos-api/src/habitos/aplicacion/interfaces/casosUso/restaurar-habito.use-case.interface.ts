import { IUseCase } from "@/shared/aplicacion/interfaces/use-case.interface"
import { RestaurarHabitoUseCaseInputDTO } from "@/src/habitos/aplicacion/clases/dtos/casosUso/restaurarHabito/restaurar-habito.use-case.input.dto"
import { RestaurarHabitoUseCaseOutputDTO } from "@/src/habitos/aplicacion/clases/dtos/casosUso/restaurarHabito/restaurar-habito.use-case.output.dto"

export interface IRestaurarHabitoUseCase extends IUseCase<
	RestaurarHabitoUseCaseInputDTO,
	RestaurarHabitoUseCaseOutputDTO
>{}
