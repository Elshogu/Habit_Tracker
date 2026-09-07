import { IUseCase } from "@/shared/aplicacion/interfaces/use-case.interface"
import { ExportarDatosUseCaseInputDTO } from "@/src/perfil/aplicacion/clases/dtos/casosUso/exportarDatos/exportar-datos.use-case.input.dto"
import { ExportarDatosUseCaseOutputDTO } from "@/src/perfil/aplicacion/clases/dtos/casosUso/exportarDatos/exportar-datos.use-case.output.dto"

export interface IExportarDatosUseCase extends IUseCase<
	ExportarDatosUseCaseInputDTO,
	ExportarDatosUseCaseOutputDTO
>{}
