import { AmistadDocumento } from "@/shared/infraestructura/clases/dtos/documentos/amistad.documento"
import { IMongoRepositorio } from "@/shared/infraestructura/interfaces/mongo/mongo-repositorio.interface"
import { ResponderSolicitudUseCaseInputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/responderSolicitud/responder-solicitud.use-case.input.dto"
import { ResponderSolicitudUseCaseOutputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/responderSolicitud/responder-solicitud.use-case.output.dto"
import { AmigosAppEx } from "@/src/amigos/aplicacion/clases/excepciones/amigos.app.ex"
import { IResponderSolicitudUseCase } from "@/src/amigos/aplicacion/interfaces/casosUso/responder-solicitud.use-case.interface"
import { AmistadAceptarInput } from "@/src/amigos/infraestructura/clases/repositorios/amistad-aceptar.repository"
import { AmistadEliminarInput } from "@/src/amigos/infraestructura/clases/repositorios/amistad-eliminar.repository"
import { Inject } from "@nestjs/common"

// Rechazar borra la fila en vez de marcarla. Guardar un rechazo no le sirve a
// nadie y así el otro puede volver a intentarlo más adelante.
export class ResponderSolicitudUseCase implements IResponderSolicitudUseCase{
	constructor(
		@Inject("IAmistadAceptarRepository")
			private amistadAceptarRepository : IMongoRepositorio<
				AmistadAceptarInput,
				AmistadDocumento | null
			>,
		@Inject("IAmistadEliminarRepository")
			private amistadEliminarRepository : IMongoRepositorio<AmistadEliminarInput, boolean>
	){}

	async execute(
		input : ResponderSolicitudUseCaseInputDTO
	) : Promise<ResponderSolicitudUseCaseOutputDTO>{
		try{
			if(!input.aceptar){
				const borrada = await this.amistadEliminarRepository.Execute({
					amistadId : input.solicitudId,
					usuarioId : input.usuarioId
				})

				if(!borrada){ throw new AmigosAppEx("La solicitud ya no existe") }

				return new ResponderSolicitudUseCaseOutputDTO(false)
			}

			const aceptada = await this.amistadAceptarRepository.Execute({
				amistadId : input.solicitudId,
				destinatarioId : input.usuarioId
			})

			if(!aceptada){ throw new AmigosAppEx("La solicitud ya no existe") }

			return new ResponderSolicitudUseCaseOutputDTO(true)
		}catch(error){
			console.error("ResponderSolicitudUseCase: ", error)

			if(error instanceof AmigosAppEx){ throw error }

			throw new AmigosAppEx()
		}
	}
}
