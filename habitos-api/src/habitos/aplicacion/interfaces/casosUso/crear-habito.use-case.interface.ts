import { IUseCase } from "@/shared/aplicacion/interfaces/use-case.interface"
import { CrearHabitoUseCaseInputDTO } from "@/src/habitos/aplicacion/clases/dtos/casosUso/crearHabito/crear-habito.use-case.input.dto"
import { CrearHabitoUseCaseOutputDTO } from "@/src/habitos/aplicacion/clases/dtos/casosUso/crearHabito/crear-habito.use-case.output.dto"

export interface ICrearHabitoUseCase extends IUseCase<
	CrearHabitoUseCaseInputDTO,
	CrearHabitoUseCaseOutputDTO
>{}
