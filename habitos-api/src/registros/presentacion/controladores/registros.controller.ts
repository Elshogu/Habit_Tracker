import { IQuery } from "@/shared/aplicacion/interfaces/query.interface"
import { FechaHabito } from "@/shared/dominio/clases/fecha-habito"
import { RegistroDocumento } from "@/shared/infraestructura/clases/dtos/documentos/registro.documento"
import { ErrorDTOResponse } from "@/shared/presentacion/clases/dtos/respuesta/error.dto.response"
import {
	UsuarioAutenticado,
	UsuarioPeticion
} from "@/shared/presentacion/decorators/usuario-autenticado.decorator"
import { LimpiarDiaUseCaseInputDTO } from "@/src/registros/aplicacion/clases/dtos/casosUso/limpiarDia/limpiar-dia.use-case.input.dto"
import { MarcarDiaUseCaseInputDTO } from "@/src/registros/aplicacion/clases/dtos/casosUso/marcarDia/marcar-dia.use-case.input.dto"
import { ILimpiarDiaUseCase } from "@/src/registros/aplicacion/interfaces/casosUso/limpiar-dia.use-case.interface"
import { IMarcarDiaUseCase } from "@/src/registros/aplicacion/interfaces/casosUso/marcar-dia.use-case.interface"
import { Racha } from "@/src/registros/dominio/clases/racha"
import { DIAS_VENTANA_RACHA } from "@/src/registros/dominio/constantes/emblema.consts"
import { FechasCumplidasInput } from "@/src/registros/infraestructura/clases/consultas/fechas-cumplidas.query"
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
			private fechasCumplidasQuery : IQuery<FechasCumplidasInput, string[]>
	){}

	/**
	 * PUT y no POST: marcar el mismo día dos veces con el mismo valor deja el
	 * sistema igual. Es la operación idempotente que el teléfono puede
	 * reintentar sin pensarlo cuando se le cae la señal.
	*/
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
					requestDTO.cumplido
				)
			)

			return new MarcarDiaResponseDTO(
				salida.fecha,
				salida.cumplido,
				salida.rachaActual,
				salida.mejorRacha,
				salida.emblemasNuevos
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
	) : Promise<{ fecha : string, rachaActual : number } | ErrorDTOResponse>{
		try{
			const salida = await this.limpiarDiaUseCase.execute(
				new LimpiarDiaUseCaseInputDTO(
					usuario.usuarioId,
					requestDTO.habitoId,
					requestDTO.fecha
				)
			)

			return { fecha : salida.fecha, rachaActual : salida.rachaActual }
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

			return new RegistrosMesResponseDTO(
				requestDTO.habitoId,
				requestDTO.mes,
				FechaHabito.diasDelMes(requestDTO.mes),
				registros.map(registro => new DiaMarcadoResponseDTO(
					registro.fecha,
					registro.cumplido
				)),
				Racha.actual(cumplidas, hoy),
				Racha.mejor(cumplidas)
			)
		}catch(error){
			return StatusServer.getStatus(
				StatusServer.INVALID,
				error instanceof Error ? error.message : error
			)
		}
	}
}
