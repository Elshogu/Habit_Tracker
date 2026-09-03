import { CustomAppEx } from "@/shared/aplicacion/clases/excepciones/custom.app.ex"
import { IQuery } from "@/shared/aplicacion/interfaces/query.interface"
import { FechaHabito } from "@/shared/dominio/clases/fecha-habito"
import { IMongoRepositorio } from "@/shared/infraestructura/interfaces/mongo/mongo-repositorio.interface"
import { ArchivarHabitoUseCaseInputDTO } from "@/src/habitos/aplicacion/clases/dtos/casosUso/archivarHabito/archivar-habito.use-case.input.dto"
import { HabitoAppEx } from "@/src/habitos/aplicacion/clases/excepciones/habito.app.ex"
import { IArchivarHabitoUseCase } from "@/src/habitos/aplicacion/interfaces/casosUso/archivar-habito.use-case.interface"
import { TipoHabito } from "@/src/habitos/dominio/enums/habito.enums"
import { HabitoDocumento } from "@/shared/infraestructura/clases/dtos/documentos/habito.documento"
import { HabitoArchivarInput } from "@/src/habitos/infraestructura/clases/repositorios/habito-archivar.repository"
import { HabitoPorIdInput } from "@/src/habitos/infraestructura/clases/consultas/habito-por-id.query"
import { Inject } from "@nestjs/common"

/**
 * Un obligatorio del mes en curso no se puede archivar: para eso está el
 * cierre de mes. Los opcionales sí, cuando el usuario quiera.
*/
export class ArchivarHabitoUseCase implements IArchivarHabitoUseCase{
	constructor(
		@Inject("IHabitoPorIdQuery")
			private habitoPorIdQuery : IQuery<HabitoPorIdInput, HabitoDocumento | null>,
		@Inject("IHabitoArchivarRepository")
			private habitoArchivarRepository : IMongoRepositorio<HabitoArchivarInput, HabitoDocumento | null>
	){}

	async execute(input : ArchivarHabitoUseCaseInputDTO) : Promise<void>{
		try{
			const habito = await this.habitoPorIdQuery.obtener({
				habitoId : input.habitoId,
				usuarioId : input.usuarioId
			})

			if(!habito){ throw new HabitoAppEx("El hábito no existe") }

			const esObligatorioVigente = habito.tipo === TipoHabito.OBLIGATORIO
				&& habito.mesAsignado === FechaHabito.mesActualUTC()

			if(esObligatorioVigente){
				throw new HabitoAppEx(
					"Este hábito es obligatorio del mes en curso. Podrás cambiarlo al cerrar el mes."
				)
			}

			await this.habitoArchivarRepository.Execute({
				habitoId : input.habitoId,
				usuarioId : input.usuarioId
			})
		}catch(error){
			console.error("ArchivarHabitoUseCase: ", error)

			if(error instanceof CustomAppEx){ throw error }

			throw new HabitoAppEx("No se pudo archivar el hábito")
		}
	}
}
