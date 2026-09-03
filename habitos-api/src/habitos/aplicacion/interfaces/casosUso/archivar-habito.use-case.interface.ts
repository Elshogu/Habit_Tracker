import { IUseCase } from "@/shared/aplicacion/interfaces/use-case.interface"
import { ArchivarHabitoUseCaseInputDTO } from "@/src/habitos/aplicacion/clases/dtos/casosUso/archivarHabito/archivar-habito.use-case.input.dto"

export interface IArchivarHabitoUseCase extends IUseCase<ArchivarHabitoUseCaseInputDTO, void>{}
