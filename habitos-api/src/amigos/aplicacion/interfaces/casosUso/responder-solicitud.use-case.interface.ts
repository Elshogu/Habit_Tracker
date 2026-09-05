import { IUseCase } from "@/shared/aplicacion/interfaces/use-case.interface"
import { ResponderSolicitudUseCaseInputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/responderSolicitud/responder-solicitud.use-case.input.dto"
import { ResponderSolicitudUseCaseOutputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/responderSolicitud/responder-solicitud.use-case.output.dto"

export interface IResponderSolicitudUseCase extends IUseCase<
	ResponderSolicitudUseCaseInputDTO,
	ResponderSolicitudUseCaseOutputDTO
>{}
