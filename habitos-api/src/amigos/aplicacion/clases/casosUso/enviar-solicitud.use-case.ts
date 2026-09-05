import { IQuery } from "@/shared/aplicacion/interfaces/query.interface"
import { AmistadDocumento } from "@/shared/infraestructura/clases/dtos/documentos/amistad.documento"
import { UsuarioDocumento } from "@/shared/infraestructura/clases/dtos/documentos/usuario.documento"
import { IMongoRepositorio } from "@/shared/infraestructura/interfaces/mongo/mongo-repositorio.interface"
import { EnviarSolicitudUseCaseInputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/enviarSolicitud/enviar-solicitud.use-case.input.dto"
import { EnviarSolicitudUseCaseOutputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/enviarSolicitud/enviar-solicitud.use-case.output.dto"
import { AmigosAppEx } from "@/src/amigos/aplicacion/clases/excepciones/amigos.app.ex"
import { IEnviarSolicitudUseCase } from "@/src/amigos/aplicacion/interfaces/casosUso/enviar-solicitud.use-case.interface"
import { CodigoAmigo } from "@/src/amigos/dominio/clases/codigo-amigo"
import { MAXIMO_AMIGOS } from "@/src/amigos/dominio/constantes/amigos.consts"
import { EstadoAmistad } from "@/src/amigos/dominio/enums/amistad.enums"
import { AmistadEntreInput } from "@/src/amigos/infraestructura/clases/consultas/amistad-entre.query"
import { AmistadesUsuarioInput } from "@/src/amigos/infraestructura/clases/consultas/amistades-usuario.query"
import { AmistadCrearInput } from "@/src/amigos/infraestructura/clases/repositorios/amistad-crear.repository"
import { Inject } from "@nestjs/common"

export class EnviarSolicitudUseCase implements IEnviarSolicitudUseCase{
	constructor(
		@Inject("IUsuarioPorCodigoQuery")
			private usuarioPorCodigoQuery : IQuery<string, UsuarioDocumento | null>,
		@Inject("IAmistadEntreQuery")
			private amistadEntreQuery : IQuery<AmistadEntreInput, AmistadDocumento | null>,
		@Inject("IAmistadesUsuarioQuery")
			private amistadesUsuarioQuery : IQuery<AmistadesUsuarioInput, AmistadDocumento[]>,
		@Inject("IAmistadCrearRepository")
			private amistadCrearRepository : IMongoRepositorio<AmistadCrearInput, AmistadDocumento>
	){}

	async execute(
		input : EnviarSolicitudUseCaseInputDTO
	) : Promise<EnviarSolicitudUseCaseOutputDTO>{
		try{
			if(!CodigoAmigo.esValido(input.codigo)){
				throw new AmigosAppEx("Ese código no tiene el formato correcto")
			}

			const destino = await this.usuarioPorCodigoQuery.obtener(
				CodigoAmigo.normalizar(input.codigo)
			)

			// Mismo mensaje que un código mal escrito: distinguirlos permitiría
			// averiguar qué códigos existen probando uno por uno.
			if(!destino){ throw new AmigosAppEx("No encontramos a nadie con ese código") }

			const destinatarioId = destino._id.toHexString()

			if(destinatarioId === input.usuarioId){
				throw new AmigosAppEx("Ese es tu propio código")
			}

			const existente = await this.amistadEntreQuery.obtener({
				unoId : input.usuarioId,
				otroId : destinatarioId
			})

			if(existente){
				throw new AmigosAppEx(
					existente.estado === EstadoAmistad.ACEPTADA
						? "Ya son amigos"
						: "Ya hay una solicitud entre ustedes"
				)
			}

			const amigos = await this.amistadesUsuarioQuery.obtener({
				usuarioId : input.usuarioId,
				estado : EstadoAmistad.ACEPTADA
			})

			if(amigos.length >= MAXIMO_AMIGOS){
				throw new AmigosAppEx("Llegaste al máximo de amigos")
			}

			const creada = await this.amistadCrearRepository.Execute({
				solicitanteId : input.usuarioId,
				destinatarioId
			})

			return new EnviarSolicitudUseCaseOutputDTO(
				creada._id.toHexString(),
				destino.nombre
			)
		}catch(error){
			console.error("EnviarSolicitudUseCase: ", error)

			if(error instanceof AmigosAppEx){ throw error }

			throw new AmigosAppEx()
		}
	}
}
