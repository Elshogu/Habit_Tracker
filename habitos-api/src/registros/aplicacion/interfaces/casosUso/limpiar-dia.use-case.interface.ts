import { IUseCase } from "@/shared/aplicacion/interfaces/use-case.interface"
import { LimpiarDiaUseCaseInputDTO } from "@/src/registros/aplicacion/clases/dtos/casosUso/limpiarDia/limpiar-dia.use-case.input.dto"
import { LimpiarDiaUseCaseOutputDTO } from "@/src/registros/aplicacion/clases/dtos/casosUso/limpiarDia/limpiar-dia.use-case.output.dto"

export interface ILimpiarDiaUseCase extends IUseCase<
	LimpiarDiaUseCaseInputDTO,
	LimpiarDiaUseCaseOutputDTO
>{}
