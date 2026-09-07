import { IQuery } from "@/shared/aplicacion/interfaces/query.interface"
import { FechaHabito } from "@/shared/dominio/clases/fecha-habito"
import { AmistadDocumento } from "@/shared/infraestructura/clases/dtos/documentos/amistad.documento"
import { ToqueDocumento } from "@/shared/infraestructura/clases/dtos/documentos/toque.documento"
import { IMongoRepositorio } from "@/shared/infraestructura/interfaces/mongo/mongo-repositorio.interface"
import { EnviarToqueUseCaseInputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/enviarToque/enviar-toque.use-case.input.dto"
import { EnviarToqueUseCaseOutputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/enviarToque/enviar-toque.use-case.output.dto"
import { AmigosAppEx } from "@/src/amigos/aplicacion/clases/excepciones/amigos.app.ex"
import { IEnviarToqueUseCase } from "@/src/amigos/aplicacion/interfaces/casosUso/enviar-toque.use-case.interface"
import { AmistadPropiaInput } from "@/src/amigos/infraestructura/clases/consultas/amistad-propia.query"
import { PerfilPublico } from "@/src/amigos/infraestructura/clases/consultas/perfiles-publicos.query"
import { ToqueCrearInput } from "@/src/amigos/infraestructura/clases/repositorios/toque-crear.repository"
import { Inject } from "@nestjs/common"

// Un empujón de ánimo a un amigo. No lleva texto libre a propósito: un mensaje
// abierto entre desconocidos que se agregaron por código es una vía de acoso, y
// moderarlo costaría más que toda la funcionalidad. Con dos tipos fijos se dice
// lo que hay que decir.
export class EnviarToqueUseCase implements IEnviarToqueUseCase{
	constructor(
		@Inject("IAmistadPropiaQuery")
			private amistadPropiaQuery : IQuery<AmistadPropiaInput, AmistadDocumento | null>,
		@Inject("IPerfilesPublicosQuery")
			private perfilesPublicosQuery : IQuery<readonly string[], PerfilPublico[]>,
		@Inject("IToqueCrearRepository")
			private toqueCrearRepository : IMongoRepositorio<ToqueCrearInput, ToqueDocumento | null>
	){}

	async execute(
		input : EnviarToqueUseCaseInputDTO
	) : Promise<EnviarToqueUseCaseOutputDTO>{
		try{
			// El permiso vive en el filtro: sólo encuentra la amistad si quien
			// envía es participante y ya está aceptada. Una solicitud sin
			// responder no da derecho a tocar a nadie.
			const amistad = await this.amistadPropiaQuery.obtener({
				amistadId : input.amistadId,
				usuarioId : input.usuarioId
			})

			if(!amistad){ throw new AmigosAppEx("Esa amistad ya no existe") }

			const paraUsuarioId = amistad.solicitanteId.toHexString() === input.usuarioId
				? amistad.destinatarioId.toHexString()
				: amistad.solicitanteId.toHexString()

			const creado = await this.toqueCrearRepository.Execute({
				deUsuarioId : input.usuarioId,
				paraUsuarioId,
				tipo : input.tipo,
				dia : FechaHabito.aDiaUTC()
			})

			const perfiles = await this.perfilesPublicosQuery.obtener([ paraUsuarioId ])
			const nombre = perfiles.find(cada => cada.usuarioId === paraUsuarioId)?.nombre
				?? "tu amigo"

			// `null` es el índice único rechazando el segundo del día. No es un
			// error: se contesta que ya estaba enviado y el teléfono lo dice sin
			// pintar nada en rojo.
			return new EnviarToqueUseCaseOutputDTO(creado !== null, nombre)
		}catch(error){
			console.error("EnviarToqueUseCase: ", error)

			if(error instanceof AmigosAppEx){ throw error }

			throw new AmigosAppEx()
		}
	}
}
