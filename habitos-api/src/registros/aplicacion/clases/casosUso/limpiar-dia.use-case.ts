import { CustomAppEx } from "@/shared/aplicacion/clases/excepciones/custom.app.ex"
import { IQuery } from "@/shared/aplicacion/interfaces/query.interface"
import { CustomDomainEx } from "@/shared/dominio/clases/excepciones/custom.domain.ex"
import { FechaHabito } from "@/shared/dominio/clases/fecha-habito"
import { HabitoDocumento } from "@/shared/infraestructura/clases/dtos/documentos/habito.documento"
import { IMongoRepositorio } from "@/shared/infraestructura/interfaces/mongo/mongo-repositorio.interface"
import { HabitoPorIdInput } from "@/src/habitos/infraestructura/clases/consultas/habito-por-id.query"
import { LimpiarDiaUseCaseInputDTO } from "@/src/registros/aplicacion/clases/dtos/casosUso/limpiarDia/limpiar-dia.use-case.input.dto"
import { LimpiarDiaUseCaseOutputDTO } from "@/src/registros/aplicacion/clases/dtos/casosUso/limpiarDia/limpiar-dia.use-case.output.dto"
import { RegistroAppEx } from "@/src/registros/aplicacion/clases/excepciones/registro.app.ex"
import { ILimpiarDiaUseCase } from "@/src/registros/aplicacion/interfaces/casosUso/limpiar-dia.use-case.interface"
import { FrecuenciaHabito } from "@/src/habitos/dominio/clases/frecuencia-habito"
import { Racha } from "@/src/registros/dominio/clases/racha"
import { RachaFrecuencia } from "@/src/registros/dominio/clases/racha-frecuencia"
import { DIAS_VENTANA_RACHA } from "@/src/registros/dominio/constantes/emblema.consts"
import { FechasCumplidasInput } from "@/src/registros/infraestructura/clases/consultas/fechas-cumplidas.query"
import { FechasPerdonadasInput } from "@/src/registros/infraestructura/clases/consultas/fechas-perdonadas.query"
import { RegistroLimpiarInput } from "@/src/registros/infraestructura/clases/repositorios/registro-limpiar.repository"
import { Inject } from "@nestjs/common"

// Los emblemas ganados no se quitan al limpiar un día: se ganaron cuando la
// racha existió. Lo que baja es la racha actual.
export class LimpiarDiaUseCase implements ILimpiarDiaUseCase{
	constructor(
		@Inject("IHabitoPorIdQuery")
			private habitoPorIdQuery : IQuery<HabitoPorIdInput, HabitoDocumento | null>,
		@Inject("IRegistroLimpiarRepository")
			private registroLimpiarRepository : IMongoRepositorio<RegistroLimpiarInput, void>,
		@Inject("IFechasCumplidasQuery")
			private fechasCumplidasQuery : IQuery<FechasCumplidasInput, string[]>,
		@Inject("IFechasPerdonadasQuery")
			private fechasPerdonadasQuery : IQuery<FechasPerdonadasInput, string[]>
	){}

	async execute(input : LimpiarDiaUseCaseInputDTO) : Promise<LimpiarDiaUseCaseOutputDTO>{
		try{
			FechaHabito.validarFormato(input.fecha)

			const habito = await this.habitoPorIdQuery.obtener({
				habitoId : input.habitoId,
				usuarioId : input.usuarioId
			})

			if(!habito){ throw new RegistroAppEx("El hábito no existe") }

			await this.registroLimpiarRepository.Execute({
				usuarioId : input.usuarioId,
				habitoId : input.habitoId,
				fecha : input.fecha
			})

			const cumplidas = new Set(await this.fechasCumplidasQuery.obtener({
				usuarioId : input.usuarioId,
				habitoId : input.habitoId,
				desde : FechaHabito.restarDias(input.fecha, DIAS_VENTANA_RACHA),
				hasta : FechaHabito.aDiaUTC()
			}))

			const perdonadas = new Set(await this.fechasPerdonadasQuery.obtener({
				usuarioId : input.usuarioId,
				habitoId : input.habitoId,
				desde : FechaHabito.restarDias(input.fecha, DIAS_VENTANA_RACHA),
				hasta : FechaHabito.aDiaUTC()
			}))

			const rachaActual = RachaFrecuencia.actual(
				cumplidas,
				Racha.ultimaCumplida(cumplidas) ?? FechaHabito.aDiaUTC(),
				FrecuenciaHabito.desdeDocumento(habito.frecuencia),
				perdonadas
			)

			return new LimpiarDiaUseCaseOutputDTO(
				input.fecha,
				rachaActual,
				[ ...perdonadas ].filter(
					fecha => fecha.startsWith(`${FechaHabito.mesDe(input.fecha)}-`)
				)
			)
		}catch(error){
			console.error("LimpiarDiaUseCase: ", error)

			if(error instanceof CustomAppEx){ throw error }
			if(error instanceof CustomDomainEx){ throw new RegistroAppEx(error.message) }

			throw new RegistroAppEx("No se pudo limpiar la marca del día")
		}
	}
}
