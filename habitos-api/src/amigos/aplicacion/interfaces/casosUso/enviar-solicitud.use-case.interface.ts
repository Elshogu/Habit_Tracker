import { IUseCase } from "@/shared/aplicacion/interfaces/use-case.interface"
import { EnviarSolicitudUseCaseInputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/enviarSolicitud/enviar-solicitud.use-case.input.dto"
import { EnviarSolicitudUseCaseOutputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/enviarSolicitud/enviar-solicitud.use-case.output.dto"

export interface IEnviarSolicitudUseCase extends IUseCase<
	EnviarSolicitudUseCaseInputDTO,
	EnviarSolicitudUseCaseOutputDTO
>{}
