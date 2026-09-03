import { CustomAppEx } from "@/shared/aplicacion/clases/excepciones/custom.app.ex"
import { CustomDomainEx } from "@/shared/dominio/clases/excepciones/custom.domain.ex"
import { UsuarioDocumento } from "@/shared/infraestructura/clases/dtos/documentos/usuario.documento"
import { IMongoRepositorio } from "@/shared/infraestructura/interfaces/mongo/mongo-repositorio.interface"
import { ActualizarPerfilUseCaseInputDTO } from "@/src/perfil/aplicacion/clases/dtos/casosUso/actualizarPerfil/actualizar-perfil.use-case.input.dto"
import { ActualizarPerfilUseCaseOutputDTO } from "@/src/perfil/aplicacion/clases/dtos/casosUso/actualizarPerfil/actualizar-perfil.use-case.output.dto"
import { PerfilAppEx } from "@/src/perfil/aplicacion/clases/excepciones/perfil.app.ex"
import { IActualizarPerfilUseCase } from "@/src/perfil/aplicacion/interfaces/casosUso/actualizar-perfil.use-case.interface"
import { PerfilReglas } from "@/src/perfil/dominio/clases/perfil-reglas"
import { PerfilActualizarInput } from "@/src/perfil/infraestructura/clases/repositorios/perfil-actualizar.repository"
import { Inject } from "@nestjs/common"

export class ActualizarPerfilUseCase implements IActualizarPerfilUseCase{
	constructor(
		@Inject("IPerfilActualizarRepository")
			private perfilActualizarRepository : IMongoRepositorio<PerfilActualizarInput, UsuarioDocumento | null>
	){}

	async execute(
		input : ActualizarPerfilUseCaseInputDTO
	) : Promise<ActualizarPerfilUseCaseOutputDTO>{
		try{
			PerfilReglas.validarNombre(input.nombre)
			PerfilReglas.validarFoto(input.fotoUrl)

			const actualizado = await this.perfilActualizarRepository.Execute({
				usuarioId : input.usuarioId,
				nombre : input.nombre,
				fotoUrl : input.fotoUrl
			})

			if(!actualizado){ throw new PerfilAppEx("El usuario no existe") }

			return new ActualizarPerfilUseCaseOutputDTO(actualizado.nombre, actualizado.fotoUrl)
		}catch(error){
			console.error("ActualizarPerfilUseCase: ", error)

			if(error instanceof CustomAppEx){ throw error }
			if(error instanceof CustomDomainEx){ throw new PerfilAppEx(error.message) }

			throw new PerfilAppEx()
		}
	}
}
