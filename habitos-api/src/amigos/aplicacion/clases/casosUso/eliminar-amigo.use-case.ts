import { IMongoRepositorio } from "@/shared/infraestructura/interfaces/mongo/mongo-repositorio.interface"
import { EliminarAmigoUseCaseInputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/eliminarAmigo/eliminar-amigo.use-case.input.dto"
import { EliminarAmigoUseCaseOutputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/eliminarAmigo/eliminar-amigo.use-case.output.dto"
import { AmigosAppEx } from "@/src/amigos/aplicacion/clases/excepciones/amigos.app.ex"
import { IEliminarAmigoUseCase } from "@/src/amigos/aplicacion/interfaces/casosUso/eliminar-amigo.use-case.interface"
import { AmistadEliminarInput } from "@/src/amigos/infraestructura/clases/repositorios/amistad-eliminar.repository"
import { Inject } from "@nestjs/common"

export class EliminarAmigoUseCase implements IEliminarAmigoUseCase{
	constructor(
		@Inject("IAmistadEliminarRepository")
			private amistadEliminarRepository : IMongoRepositorio<AmistadEliminarInput, boolean>
	){}

	async execute(
		input : EliminarAmigoUseCaseInputDTO
	) : Promise<EliminarAmigoUseCaseOutputDTO>{
		try{
			const eliminado = await this.amistadEliminarRepository.Execute({
				amistadId : input.amistadId,
				usuarioId : input.usuarioId
			})

			if(!eliminado){ throw new AmigosAppEx("Esa amistad ya no existe") }

			return new EliminarAmigoUseCaseOutputDTO(true)
		}catch(error){
			console.error("EliminarAmigoUseCase: ", error)

			if(error instanceof AmigosAppEx){ throw error }

			throw new AmigosAppEx()
		}
	}
}
