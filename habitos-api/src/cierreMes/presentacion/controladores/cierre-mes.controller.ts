import { ErrorDTOResponse } from "@/shared/presentacion/clases/dtos/respuesta/error.dto.response"
import {
	UsuarioAutenticado,
	UsuarioPeticion
} from "@/shared/presentacion/decorators/usuario-autenticado.decorator"
import { ResolverCierreMesUseCaseInputDTO } from "@/src/cierreMes/aplicacion/clases/dtos/casosUso/resolverCierreMes/resolver-cierre-mes.use-case.input.dto"
import { IEstadoCierreMesUseCase } from "@/src/cierreMes/aplicacion/interfaces/casosUso/estado-cierre-mes.use-case.interface"
import { IResolverCierreMesUseCase } from "@/src/cierreMes/aplicacion/interfaces/casosUso/resolver-cierre-mes.use-case.interface"
import { ResolverCierreMesRequestDTO } from "@/src/cierreMes/presentacion/dtos/peticion/resolver-cierre-mes.request.dto"
import {
	EstadoCierreMesResponseDTO,
	HabitoVencidoResponseDTO
} from "@/src/cierreMes/presentacion/dtos/respuesta/cierre-mes.response.dto"
import { HabitoResponseDTO } from "@/src/habitos/presentacion/dtos/respuesta/habito.response.dto"
import { Body, Controller, Get, Inject, Post } from "@nestjs/common"
import { StatusServer } from "http-status-pro"

@Controller("cierre-mes")
export class CierreMesController{
	constructor(
		@Inject("IEstadoCierreMesUseCase")
			private estadoCierreMesUseCase : IEstadoCierreMesUseCase,
		@Inject("IResolverCierreMesUseCase")
			private resolverCierreMesUseCase : IResolverCierreMesUseCase
	){}

	@Get()
	async obtenerEstado(
		@UsuarioAutenticado() usuario : UsuarioPeticion
	) : Promise<EstadoCierreMesResponseDTO | ErrorDTOResponse>{
		try{
			const salida = await this.estadoCierreMesUseCase.execute(usuario.usuarioId)

			return new EstadoCierreMesResponseDTO(
				salida.pendiente,
				salida.mesVencido,
				salida.mesNuevo,
				salida.habitosVencidos.map(habito => new HabitoVencidoResponseDTO(
					habito.id,
					habito.nombre,
					habito.icono,
					habito.color,
					habito.diasCumplidos,
					habito.diasDelMes
				))
			)
		}catch(error){
			return StatusServer.getStatus(
				StatusServer.INVALID,
				error instanceof Error ? error.message : error
			)
		}
	}

	@Post()
	async resolver(
		@UsuarioAutenticado() usuario : UsuarioPeticion,
		@Body() requestDTO : ResolverCierreMesRequestDTO
	) : Promise<HabitoResponseDTO[] | ErrorDTOResponse>{
		try{
			const salida = await this.resolverCierreMesUseCase.execute(
				new ResolverCierreMesUseCaseInputDTO(
					usuario.usuarioId,
					requestDTO.decisiones,
					requestDTO.nuevosObligatorios
				)
			)

			return salida.obligatorios.map(habito => new HabitoResponseDTO(
				habito.id,
				habito.nombre,
				habito.icono,
				habito.color,
				habito.tipo,
				habito.mesAsignado,
				habito.orden,
				habito.privado,
				habito.recordatorio,
				habito.frecuencia
			))
		}catch(error){
			return StatusServer.getStatus(
				StatusServer.INVALID,
				error instanceof Error ? error.message : error
			)
		}
	}
}
