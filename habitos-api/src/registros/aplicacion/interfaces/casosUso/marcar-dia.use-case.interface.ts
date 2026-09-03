import { IUseCase } from "@/shared/aplicacion/interfaces/use-case.interface"
import { MarcarDiaUseCaseInputDTO } from "@/src/registros/aplicacion/clases/dtos/casosUso/marcarDia/marcar-dia.use-case.input.dto"
import { MarcarDiaUseCaseOutputDTO } from "@/src/registros/aplicacion/clases/dtos/casosUso/marcarDia/marcar-dia.use-case.output.dto"

export interface IMarcarDiaUseCase extends IUseCase<
	MarcarDiaUseCaseInputDTO,
	MarcarDiaUseCaseOutputDTO
>{}
