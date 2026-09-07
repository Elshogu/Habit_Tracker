import { IQuery } from "@/shared/aplicacion/interfaces/query.interface"
import { FechaHabito } from "@/shared/dominio/clases/fecha-habito"
import { HabitoDocumento } from "@/shared/infraestructura/clases/dtos/documentos/habito.documento"
import { RegistroDocumento } from "@/shared/infraestructura/clases/dtos/documentos/registro.documento"
import { ErrorDTOResponse } from "@/shared/presentacion/clases/dtos/respuesta/error.dto.response"
import {
	UsuarioAutenticado,
	UsuarioPeticion
} from "@/shared/presentacion/decorators/usuario-autenticado.decorator"
import { FrecuenciaHabito } from "@/src/habitos/dominio/clases/frecuencia-habito"
import { HabitoPorIdInput } from "@/src/habitos/infraestructura/clases/consultas/habito-por-id.query"
import { LimpiarDiaUseCaseInputDTO } from "@/src/registros/aplicacion/clases/dtos/casosUso/limpiarDia/limpiar-dia.use-case.input.dto"
import { MarcarDiaUseCaseInputDTO } from "@/src/registros/aplicacion/clases/dtos/casosUso/marcarDia/marcar-dia.use-case.input.dto"
import { ILimpiarDiaUseCase } from "@/src/registros/aplicacion/interfaces/casosUso/limpiar-dia.use-case.interface"
import { ObtenerEstadisticasUseCaseInputDTO } from "@/src/registros/aplicacion/clases/dtos/casosUso/obtenerEstadisticas/obtener-estadisticas.use-case.input.dto"
import { IObtenerEstadisticasUseCase } from "@/src/registros/aplicacion/interfaces/casosUso/obtener-estadisticas.use-case.interface"
import {
	EstadisticaHabitoResponseDTO,
	EstadisticaMesResponseDTO,
	EstadisticasResponseDTO
} from "@/src/registros/presentacion/dtos/respuesta/estadisticas.response.dto"
import { IMarcarDiaUseCase } from "@/src/registros/aplicacion/interfaces/casosUso/marcar-dia.use-case.interface"
import { Racha } from "@/src/registros/dominio/clases/racha"
import { RachaFrecuencia } from "@/src/registros/dominio/clases/racha-frecuencia"
import { DIAS_VENTANA_RACHA } from "@/src/registros/dominio/constantes/emblema.consts"
import { FechasCumplidasInput } from "@/src/registros/infraestructura/clases/consultas/fechas-cumplidas.query"
import { FechasPerdonadasInput } from "@/src/registros/infraestructura/clases/consultas/fechas-perdonadas.query"
import { RegistrosMesInput } from "@/src/registros/infraestructura/clases/consultas/registros-mes.query"
import { LimpiarDiaRequestDTO } from "@/src/registros/presentacion/dtos/peticion/limpiar-dia.request.dto"
import { MarcarDiaRequestDTO } from "@/src/registros/presentacion/dtos/peticion/marcar-dia.request.dto"
import { RegistrosMesRequestDTO } from "@/src/registros/presentacion/dtos/peticion/registros-mes.request.dto"
import { MarcarDiaResponseDTO } from "@/src/registros/presentacion/dtos/respuesta/marcar-dia.response.dto"
import {
	DiaMarcadoResponseDTO,
	RegistrosMesResponseDTO
} from "@/src/registros/presentacion/dtos/respuesta/registros-mes.response.dto"
import { Body, Controller, Delete, Get, Inject, Put, Query } from "@nestjs/common"
import { StatusServer } from "http-status-pro"

@Controller("registros")
export class RegistrosController{
	constructor(
		@Inject("IMarcarDiaUseCase")
			private marcarDiaUseCase : IMarcarDiaUseCase,
		@Inject("ILimpiarDiaUseCase")
			private limpiarDiaUseCase : ILimpiarDiaUseCase,
		@Inject("IRegistrosMesQuery")
			private registrosMesQuery : IQuery<RegistrosMesInput, RegistroDocumento[]>,
		@Inject("IFechasCumplidasQuery")
			private fechasCumplidasQuery : IQuery<FechasCumplidasInput, string[]>,
		@Inject("IFechasPerdonadasQuery")
			private fechasPerdonadasQuery : IQuery<FechasPerdonadasInput, string[]>,
		@Inject("IObtenerEstadisticasUseCase")
			private obtenerEstadisticasUseCase : IObtenerEstadisticasUseCase,
		@Inject("IHabitoPorIdQuery")
			private habitoPorIdQuery : IQuery<HabitoPorIdInput, HabitoDocumento | null>
	){}

	// PUT y no POST: marcar el mismo día dos veces deja el sistema igual, así el
	// teléfono puede reintentar sin pensarlo.
	@Put()
	async marcar(
		@UsuarioAutenticado() usuario : UsuarioPeticion,
		@Body() requestDTO : MarcarDiaRequestDTO
	) : Promise<MarcarDiaResponseDTO | ErrorDTOResponse>{
		try{
			const salida = await this.marcarDiaUseCase.execute(
				new MarcarDiaUseCaseInputDTO(
					usuario.usuarioId,
					requestDTO.habitoId,
					requestDTO.fecha,
					requestDTO.cumplido,
					requestDTO.usarComodin === true
				)
			)

			return new MarcarDiaResponseDTO(
				salida.fecha,
				salida.cumplido,
				salida.rachaActual,
				salida.mejorRacha,
				salida.emblemasNuevos,
				salida.diasGracia,
				salida.comodinDisponible
			)
		}catch(error){
			return StatusServer.getStatus(
				StatusServer.INVALID,
				error instanceof Error ? error.message : error
			)
		}
	}

	@Delete()
	async limpiar(
		@UsuarioAutenticado() usuario : UsuarioPeticion,
		@Body() requestDTO : LimpiarDiaRequestDTO
	) : Promise<{
		fecha : string,
		rachaActual : number,
		diasGracia : readonly string[]
	} | ErrorDTOResponse>{
		try{
			const salida = await this.limpiarDiaUseCase.execute(
				new LimpiarDiaUseCaseInputDTO(
					usuario.usuarioId,
					requestDTO.habitoId,
					requestDTO.fecha
				)
			)

			return {
				fecha : salida.fecha,
				rachaActual : salida.rachaActual,
				diasGracia : salida.diasGracia
			}
		}catch(error){
			return StatusServer.getStatus(
				StatusServer.INVALID,
				error instanceof Error ? error.message : error
			)
		}
	}

	// Resumen de los ultimos meses. El numero de meses llega por query para que
	// la app pueda pedir menos en pantallas pequenas sin tocar la API.
	@Get("estadisticas")
	async estadisticas(
		@UsuarioAutenticado() usuario : UsuarioPeticion,
		@Query("meses") meses ?: string
	) : Promise<EstadisticasResponseDTO | ErrorDTOResponse>{
		try{
			const salida = await this.obtenerEstadisticasUseCase.execute(
				new ObtenerEstadisticasUseCaseInputDTO(
					usuario.usuarioId,
					parseInt(meses ?? "6") || 6
				)
			)

			return new EstadisticasResponseDTO(
				salida.desde,
				salida.habitos.map(habito => new EstadisticaHabitoResponseDTO(
					habito.habitoId,
					habito.nombre,
					habito.icono,
					habito.color,
					habito.privado,
					habito.cumplidos,
					habito.fallados,
					habito.queTocaban,
					habito.porcentaje,
					habito.rachaActual,
					habito.mejorRacha
				)),
				salida.meses.map(mes => new EstadisticaMesResponseDTO(
					mes.mes,
					mes.cumplidos,
					mes.fallados,
					mes.queTocaban,
					mes.porcentaje
				)),
				salida.totalCumplidos,
				salida.totalFallados,
				salida.mejorRachaGlobal
			)
		}catch(error){
			return StatusServer.getStatus(
				StatusServer.INVALID,
				error instanceof Error ? error.message : error
			)
		}
	}

	@Get("mes")
	async obtenerMes(
		@UsuarioAutenticado() usuario : UsuarioPeticion,
		@Query() requestDTO : RegistrosMesRequestDTO
	) : Promise<RegistrosMesResponseDTO | ErrorDTOResponse>{
		try{
			// El hábito hace falta por su frecuencia: sin ella esta vista
			// calculaba la racha como si todo fuera diario y contestaba un
			// número distinto al que devolvía marcar el día.
			const habito = await this.habitoPorIdQuery.obtener({
				habitoId : requestDTO.habitoId,
				usuarioId : usuario.usuarioId
			})

			const registros = await this.registrosMesQuery.obtener({
				usuarioId : usuario.usuarioId,
				habitoId : requestDTO.habitoId,
				mes : requestDTO.mes
			})

			const hoy = FechaHabito.aDiaUTC()

			const cumplidas = new Set(await this.fechasCumplidasQuery.obtener({
				usuarioId : usuario.usuarioId,
				habitoId : requestDTO.habitoId,
				desde : FechaHabito.restarDias(hoy, DIAS_VENTANA_RACHA),
				hasta : hoy
			}))

			const perdonadas = new Set(await this.fechasPerdonadasQuery.obtener({
				usuarioId : usuario.usuarioId,
				habitoId : requestDTO.habitoId,
				desde : FechaHabito.restarDias(hoy, DIAS_VENTANA_RACHA),
				hasta : hoy
			}))

			const frecuencia = FrecuenciaHabito.desdeDocumento(habito?.frecuencia)
			// Hasta el ultimo dia verde, no hasta hoy.
			const hastaRacha = Racha.ultimaCumplida(cumplidas) ?? hoy
			const delMes = [ ...perdonadas ].filter(
				fecha => fecha.startsWith(`${requestDTO.mes}-`)
			)

			return new RegistrosMesResponseDTO(
				requestDTO.habitoId,
				requestDTO.mes,
				FechaHabito.diasDelMes(requestDTO.mes),
				registros.map(registro => new DiaMarcadoResponseDTO(
					registro.fecha,
					registro.cumplido
				)),
				RachaFrecuencia.actual(cumplidas, hastaRacha, frecuencia, perdonadas),
				RachaFrecuencia.mejor(cumplidas, hoy, frecuencia, perdonadas),
				delMes,
				// El comodín de ese mes sigue libre: el teléfono lo usa para
				// saber si preguntar al marcar en rojo.
				delMes.length === 0
			)
		}catch(error){
			return StatusServer.getStatus(
				StatusServer.INVALID,
				error instanceof Error ? error.message : error
			)
		}
	}
}
