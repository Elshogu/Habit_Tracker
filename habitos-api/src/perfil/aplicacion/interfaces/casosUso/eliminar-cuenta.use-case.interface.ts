import { IUseCase } from "@/shared/aplicacion/interfaces/use-case.interface"
import { EliminarCuentaUseCaseInputDTO } from "@/src/perfil/aplicacion/clases/dtos/casosUso/eliminarCuenta/eliminar-cuenta.use-case.input.dto"
import { EliminarCuentaUseCaseOutputDTO } from "@/src/perfil/aplicacion/clases/dtos/casosUso/eliminarCuenta/eliminar-cuenta.use-case.output.dto"

export interface IEliminarCuentaUseCase extends IUseCase<
	EliminarCuentaUseCaseInputDTO,
	EliminarCuentaUseCaseOutputDTO
>{}
