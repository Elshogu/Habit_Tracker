import { CustomAppEx } from "@/shared/aplicacion/clases/excepciones/custom.app.ex"
import { IQuery } from "@/shared/aplicacion/interfaces/query.interface"
import { CustomDomainEx } from "@/shared/dominio/clases/excepciones/custom.domain.ex"
import { IMongoRepositorio } from "@/shared/infraestructura/interfaces/mongo/mongo-repositorio.interface"
import { CrearHabitoUseCaseInputDTO } from "@/src/habitos/aplicacion/clases/dtos/casosUso/crearHabito/crear-habito.use-case.input.dto"
import { CrearHabitoUseCaseOutputDTO } from "@/src/habitos/aplicacion/clases/dtos/casosUso/crearHabito/crear-habito.use-case.output.dto"
import { HabitoDTO } from "@/src/habitos/aplicacion/clases/dtos/habito.dto"
import { HabitoAppEx } from "@/src/habitos/aplicacion/clases/excepciones/habito.app.ex"
import { ICrearHabitoUseCase } from "@/src/habitos/aplicacion/interfaces/casosUso/crear-habito.use-case.interface"
import { FrecuenciaHabito } from "@/src/habitos/dominio/clases/frecuencia-habito"
import { HabitoReglas } from "@/src/habitos/dominio/clases/habito-reglas"
import { TipoHabito } from "@/src/habitos/dominio/enums/habito.enums"
import { HabitoDocumento } from "@/shared/infraestructura/clases/dtos/documentos/habito.documento"
import { HabitosInsertarInput } from "@/src/habitos/infraestructura/clases/repositorios/habitos-insertar.repository"
import { Inject } from "@nestjs/common"

// Sólo opcionales. Los obligatorios nacen en el onboarding y se renuevan en el
// cierre de mes; si se crearan aquí, el compromiso mensual no significaría nada.
export class CrearHabitoUseCase implements ICrearHabitoUseCase{
	constructor(
		@Inject("IHabitosActivosQuery")
			private habitosActivosQuery : IQuery<string, HabitoDocumento[]>,
		@Inject("IHabitosInsertarRepository")
			private habitosInsertarRepository : IMongoRepositorio<HabitosInsertarInput, HabitoDocumento[]>
	){}

	async execute(input : CrearHabitoUseCaseInputDTO) : Promise<CrearHabitoUseCaseOutputDTO>{
		try{
			HabitoReglas.validarNombre(input.nombre)
			HabitoReglas.validarIcono(input.icono)
			HabitoReglas.validarColor(input.color)
			HabitoReglas.validarRecordatorio(input.recordatorio)
			FrecuenciaHabito.validar(input.frecuencia)

			const activos = await this.habitosActivosQuery.obtener(input.usuarioId)

			HabitoReglas.validarCupo(activos.length)

			const ordenInicial = activos.reduce(
				(maximo, habito) => Math.max(maximo, habito.orden),
				-1
			) + 1

			const [insertado] = await this.habitosInsertarRepository.Execute({
				usuarioId : input.usuarioId,
				habitos : [{
					nombre : input.nombre,
					icono : input.icono,
					color : input.color,
					tipo : TipoHabito.OPCIONAL,
					mesAsignado : null,
					privado : input.privado,
					recordatorio : input.recordatorio,
					frecuencia : FrecuenciaHabito.limpiar(input.frecuencia)
				}],
				ordenInicial
			})

			return new CrearHabitoUseCaseOutputDTO(HabitoDTO.desdeDocumento(insertado))
		}catch(error){
			console.error("CrearHabitoUseCase: ", error)

			if(error instanceof CustomAppEx){ throw error }
			if(error instanceof CustomDomainEx){ throw new HabitoAppEx(error.message) }

			throw new HabitoAppEx("No se pudo crear el hábito")
		}
	}
}
