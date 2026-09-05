import { IQuery } from "@/shared/aplicacion/interfaces/query.interface"
import { UsuarioDocumento } from "@/shared/infraestructura/clases/dtos/documentos/usuario.documento"
import { IMongoRepositorio } from "@/shared/infraestructura/interfaces/mongo/mongo-repositorio.interface"
import { ObtenerCodigoUseCaseInputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/obtenerCodigo/obtener-codigo.use-case.input.dto"
import { ObtenerCodigoUseCaseOutputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/obtenerCodigo/obtener-codigo.use-case.output.dto"
import { AmigosAppEx } from "@/src/amigos/aplicacion/clases/excepciones/amigos.app.ex"
import { IObtenerCodigoUseCase } from "@/src/amigos/aplicacion/interfaces/casosUso/obtener-codigo.use-case.interface"
import { CodigoAmigo } from "@/src/amigos/dominio/clases/codigo-amigo"
import { UsuarioAsignarCodigoInput } from "@/src/amigos/infraestructura/clases/repositorios/usuario-asignar-codigo.repository"
import { Inject } from "@nestjs/common"

const INTENTOS = 5

// El código se crea la primera vez que se pide, no al registrarse: quien nunca
// abre la pantalla de amigos no necesita tenerlo.
export class ObtenerCodigoUseCase implements IObtenerCodigoUseCase{
	constructor(
		@Inject("IPerfilQuery")
			private perfilQuery : IQuery<string, UsuarioDocumento | null>,
		@Inject("IUsuarioPorCodigoQuery")
			private usuarioPorCodigoQuery : IQuery<string, UsuarioDocumento | null>,
		@Inject("IUsuarioAsignarCodigoRepository")
			private usuarioAsignarCodigoRepository : IMongoRepositorio<
				UsuarioAsignarCodigoInput,
				UsuarioDocumento | null
			>
	){}

	async execute(
		input : ObtenerCodigoUseCaseInputDTO
	) : Promise<ObtenerCodigoUseCaseOutputDTO>{
		try{
			const usuario = await this.perfilQuery.obtener(input.usuarioId)

			if(!usuario){ throw new AmigosAppEx("El usuario no existe") }

			if(usuario.codigoAmigo){
				return new ObtenerCodigoUseCaseOutputDTO(usuario.codigoAmigo)
			}

			for(let intento = 0; intento < INTENTOS; intento += 1){
				const candidato = CodigoAmigo.generar()

				if(await this.usuarioPorCodigoQuery.obtener(candidato)){ continue }

				const asignado = await this.usuarioAsignarCodigoRepository.Execute({
					usuarioId : input.usuarioId,
					codigo : candidato
				})

				// null significa que otra petición ganó la carrera: se relee.
				if(asignado?.codigoAmigo){
					return new ObtenerCodigoUseCaseOutputDTO(asignado.codigoAmigo)
				}

				const recargado = await this.perfilQuery.obtener(input.usuarioId)

				if(recargado?.codigoAmigo){
					return new ObtenerCodigoUseCaseOutputDTO(recargado.codigoAmigo)
				}
			}

			throw new AmigosAppEx("No se pudo generar un código libre")
		}catch(error){
			console.error("ObtenerCodigoUseCase: ", error)

			if(error instanceof AmigosAppEx){ throw error }

			throw new AmigosAppEx()
		}
	}
}
