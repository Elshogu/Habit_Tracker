import { CustomAppEx } from "@/shared/aplicacion/clases/excepciones/custom.app.ex"
import { CustomDomainEx } from "@/shared/dominio/clases/excepciones/custom.domain.ex"
import { IMongoRepositorio } from "@/shared/infraestructura/interfaces/mongo/mongo-repositorio.interface"
import { ActualizarHabitoUseCaseInputDTO } from "@/src/habitos/aplicacion/clases/dtos/casosUso/actualizarHabito/actualizar-habito.use-case.input.dto"
import { ActualizarHabitoUseCaseOutputDTO } from "@/src/habitos/aplicacion/clases/dtos/casosUso/actualizarHabito/actualizar-habito.use-case.output.dto"
import { HabitoDTO } from "@/src/habitos/aplicacion/clases/dtos/habito.dto"
import { HabitoAppEx } from "@/src/habitos/aplicacion/clases/excepciones/habito.app.ex"
import { IActualizarHabitoUseCase } from "@/src/habitos/aplicacion/interfaces/casosUso/actualizar-habito.use-case.interface"
import { FrecuenciaHabito } from "@/src/habitos/dominio/clases/frecuencia-habito"
import { HabitoReglas } from "@/src/habitos/dominio/clases/habito-reglas"
import { HabitoDocumento } from "@/shared/infraestructura/clases/dtos/documentos/habito.documento"
import { HabitoActualizarInput } from "@/src/habitos/infraestructura/clases/repositorios/habito-actualizar.repository"
import { Inject } from "@nestjs/common"

export class ActualizarHabitoUseCase implements IActualizarHabitoUseCase{
	constructor(
		@Inject("IHabitoActualizarRepository")
			private habitoActualizarRepository : IMongoRepositorio<HabitoActualizarInput, HabitoDocumento | null>
	){}

	async execute(
		input : ActualizarHabitoUseCaseInputDTO
	) : Promise<ActualizarHabitoUseCaseOutputDTO>{
		try{
			HabitoReglas.validarNombre(input.nombre)
			HabitoReglas.validarIcono(input.icono)
			HabitoReglas.validarColor(input.color)

			if(input.recordatorio !== undefined){
				HabitoReglas.validarRecordatorio(input.recordatorio)
			}

			if(input.frecuencia !== undefined){
				FrecuenciaHabito.validar(input.frecuencia)
			}

			const actualizado = await this.habitoActualizarRepository.Execute({
				habitoId : input.habitoId,
				usuarioId : input.usuarioId,
				nombre : input.nombre,
				icono : input.icono,
				color : input.color,
				privado : input.privado,
				recordatorio : input.recordatorio,
				frecuencia : input.frecuencia === undefined
					? undefined
					: FrecuenciaHabito.limpiar(input.frecuencia)
			})

			if(!actualizado){ throw new HabitoAppEx("El hábito no existe") }

			return new ActualizarHabitoUseCaseOutputDTO(HabitoDTO.desdeDocumento(actualizado))
		}catch(error){
			console.error("ActualizarHabitoUseCase: ", error)

			if(error instanceof CustomAppEx){ throw error }
			if(error instanceof CustomDomainEx){ throw new HabitoAppEx(error.message) }

			throw new HabitoAppEx("No se pudo actualizar el hábito")
		}
	}
}
