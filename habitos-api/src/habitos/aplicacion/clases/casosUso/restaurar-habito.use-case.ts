import { CustomAppEx } from "@/shared/aplicacion/clases/excepciones/custom.app.ex"
import { IQuery } from "@/shared/aplicacion/interfaces/query.interface"
import { CustomDomainEx } from "@/shared/dominio/clases/excepciones/custom.domain.ex"
import { HabitoDocumento } from "@/shared/infraestructura/clases/dtos/documentos/habito.documento"
import { IMongoRepositorio } from "@/shared/infraestructura/interfaces/mongo/mongo-repositorio.interface"
import { RestaurarHabitoUseCaseInputDTO } from "@/src/habitos/aplicacion/clases/dtos/casosUso/restaurarHabito/restaurar-habito.use-case.input.dto"
import { RestaurarHabitoUseCaseOutputDTO } from "@/src/habitos/aplicacion/clases/dtos/casosUso/restaurarHabito/restaurar-habito.use-case.output.dto"
import { HabitoDTO } from "@/src/habitos/aplicacion/clases/dtos/habito.dto"
import { HabitoAppEx } from "@/src/habitos/aplicacion/clases/excepciones/habito.app.ex"
import { IRestaurarHabitoUseCase } from "@/src/habitos/aplicacion/interfaces/casosUso/restaurar-habito.use-case.interface"
import { HabitoReglas } from "@/src/habitos/dominio/clases/habito-reglas"
import { HabitoRestaurarInput } from "@/src/habitos/infraestructura/clases/repositorios/habito-restaurar.repository"
import { Inject } from "@nestjs/common"

// Saca un habito del archivo. El cupo se comprueba aqui: restaurar ocupa un
// lugar entre los activos igual que crear uno nuevo.
export class RestaurarHabitoUseCase implements IRestaurarHabitoUseCase{
	constructor(
		@Inject("IHabitosActivosQuery")
			private habitosActivosQuery : IQuery<string, HabitoDocumento[]>,
		@Inject("IHabitoRestaurarRepository")
			private habitoRestaurarRepository : IMongoRepositorio<
				HabitoRestaurarInput,
				HabitoDocumento | null
			>
	){}

	async execute(
		input : RestaurarHabitoUseCaseInputDTO
	) : Promise<RestaurarHabitoUseCaseOutputDTO>{
		try{
			const activos = await this.habitosActivosQuery.obtener(input.usuarioId)

			HabitoReglas.validarCupo(activos.length)

			const orden = activos.reduce(
				(maximo, habito) => Math.max(maximo, habito.orden),
				-1
			) + 1

			const restaurado = await this.habitoRestaurarRepository.Execute({
				habitoId : input.habitoId,
				usuarioId : input.usuarioId,
				orden
			})

			if(!restaurado){ throw new HabitoAppEx("Ese hábito archivado no existe") }

			return new RestaurarHabitoUseCaseOutputDTO(HabitoDTO.desdeDocumento(restaurado))
		}catch(error){
			console.error("RestaurarHabitoUseCase: ", error)

			if(error instanceof CustomAppEx){ throw error }
			if(error instanceof CustomDomainEx){ throw new HabitoAppEx(error.message) }

			throw new HabitoAppEx("No se pudo restaurar el hábito")
		}
	}
}
