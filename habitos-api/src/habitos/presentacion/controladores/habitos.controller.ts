import { IQuery } from "@/shared/aplicacion/interfaces/query.interface"
import { ErrorDTOResponse } from "@/shared/presentacion/clases/dtos/respuesta/error.dto.response"
import {
	UsuarioAutenticado,
	UsuarioPeticion
} from "@/shared/presentacion/decorators/usuario-autenticado.decorator"
import { ActualizarHabitoUseCaseInputDTO } from "@/src/habitos/aplicacion/clases/dtos/casosUso/actualizarHabito/actualizar-habito.use-case.input.dto"
import { ArchivarHabitoUseCaseInputDTO } from "@/src/habitos/aplicacion/clases/dtos/casosUso/archivarHabito/archivar-habito.use-case.input.dto"
import { CompletarOnboardingUseCaseInputDTO } from "@/src/habitos/aplicacion/clases/dtos/casosUso/completarOnboarding/completar-onboarding.use-case.input.dto"
import { CrearHabitoUseCaseInputDTO } from "@/src/habitos/aplicacion/clases/dtos/casosUso/crearHabito/crear-habito.use-case.input.dto"
import { FRECUENCIA_DIARIA } from "@/src/habitos/dominio/clases/frecuencia-habito"
import { HabitoDTO } from "@/src/habitos/aplicacion/clases/dtos/habito.dto"
import { IActualizarHabitoUseCase } from "@/src/habitos/aplicacion/interfaces/casosUso/actualizar-habito.use-case.interface"
import { IRestaurarHabitoUseCase } from "@/src/habitos/aplicacion/interfaces/casosUso/restaurar-habito.use-case.interface"
import { RestaurarHabitoUseCaseInputDTO } from "@/src/habitos/aplicacion/clases/dtos/casosUso/restaurarHabito/restaurar-habito.use-case.input.dto"
import { IArchivarHabitoUseCase } from "@/src/habitos/aplicacion/interfaces/casosUso/archivar-habito.use-case.interface"
import { ICompletarOnboardingUseCase } from "@/src/habitos/aplicacion/interfaces/casosUso/completar-onboarding.use-case.interface"
import { ICrearHabitoUseCase } from "@/src/habitos/aplicacion/interfaces/casosUso/crear-habito.use-case.interface"
import {
	COLORES_HABITO,
	ICONOS_HABITO,
	LIMITE_HABITOS_ACTIVOS,
	OBLIGATORIOS_POR_MES
} from "@/src/habitos/dominio/constantes/habito.consts"
import { HabitoDocumento } from "@/shared/infraestructura/clases/dtos/documentos/habito.documento"
import { ActualizarHabitoRequestDTO } from "@/src/habitos/presentacion/dtos/peticion/actualizar-habito.request.dto"
import { CompletarOnboardingRequestDTO } from "@/src/habitos/presentacion/dtos/peticion/completar-onboarding.request.dto"
import { CrearHabitoRequestDTO } from "@/src/habitos/presentacion/dtos/peticion/crear-habito.request.dto"
import { CatalogoResponseDTO } from "@/src/habitos/presentacion/dtos/respuesta/catalogo.response.dto"
import { HabitoResponseDTO } from "@/src/habitos/presentacion/dtos/respuesta/habito.response.dto"
import { Body, Controller, Get, Inject, Param, Patch, Post } from "@nestjs/common"
import { StatusServer } from "http-status-pro"

@Controller("habitos")
export class HabitosController{
	constructor(
		@Inject("ICompletarOnboardingUseCase")
			private completarOnboardingUseCase : ICompletarOnboardingUseCase,
		@Inject("ICrearHabitoUseCase")
			private crearHabitoUseCase : ICrearHabitoUseCase,
		@Inject("IActualizarHabitoUseCase")
			private actualizarHabitoUseCase : IActualizarHabitoUseCase,
		@Inject("IArchivarHabitoUseCase")
			private archivarHabitoUseCase : IArchivarHabitoUseCase,
		@Inject("IHabitosActivosQuery")
			private habitosActivosQuery : IQuery<string, HabitoDocumento[]>,
		@Inject("IHabitosArchivadosQuery")
			private habitosArchivadosQuery : IQuery<string, HabitoDocumento[]>,
		@Inject("IRestaurarHabitoUseCase")
			private restaurarHabitoUseCase : IRestaurarHabitoUseCase
	){}

	private aResponse(habito : HabitoDTO) : HabitoResponseDTO{
		return new HabitoResponseDTO(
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
		)
	}

	@Get("catalogo")
	obtenerCatalogo() : CatalogoResponseDTO{
		return new CatalogoResponseDTO(
			ICONOS_HABITO,
			COLORES_HABITO,
			LIMITE_HABITOS_ACTIVOS,
			OBLIGATORIOS_POR_MES
		)
	}

	@Get()
	async obtenerActivos(
		@UsuarioAutenticado() usuario : UsuarioPeticion
	) : Promise<HabitoResponseDTO[] | ErrorDTOResponse>{
		try{
			const documentos = await this.habitosActivosQuery.obtener(usuario.usuarioId)

			return documentos
				.map(documento => HabitoDTO.desdeDocumento(documento))
				.map(habito => this.aResponse(habito))
		}catch(error){
			return StatusServer.getStatus(
				StatusServer.INVALID,
				error instanceof Error ? error.message : error
			)
		}
	}

	@Get("archivados")
	async obtenerArchivados(
		@UsuarioAutenticado() usuario : UsuarioPeticion
	) : Promise<HabitoResponseDTO[] | ErrorDTOResponse>{
		try{
			const documentos = await this.habitosArchivadosQuery.obtener(usuario.usuarioId)

			return documentos
				.map(documento => HabitoDTO.desdeDocumento(documento))
				.map(habito => this.aResponse(habito))
		}catch(error){
			return StatusServer.getStatus(
				StatusServer.INVALID,
				error instanceof Error ? error.message : error
			)
		}
	}

	@Post(":habitoId/restaurar")
	async restaurar(
		@UsuarioAutenticado() usuario : UsuarioPeticion,
		@Param("habitoId") habitoId : string
	) : Promise<HabitoResponseDTO | ErrorDTOResponse>{
		try{
			const salida = await this.restaurarHabitoUseCase.execute(
				new RestaurarHabitoUseCaseInputDTO(usuario.usuarioId, habitoId)
			)

			return this.aResponse(salida.habito)
		}catch(error){
			return StatusServer.getStatus(
				StatusServer.INVALID,
				error instanceof Error ? error.message : error
			)
		}
	}

	@Post("onboarding")
	async completarOnboarding(
		@UsuarioAutenticado() usuario : UsuarioPeticion,
		@Body() requestDTO : CompletarOnboardingRequestDTO
	) : Promise<HabitoResponseDTO[] | ErrorDTOResponse>{
		try{
			const salida = await this.completarOnboardingUseCase.execute(
				new CompletarOnboardingUseCaseInputDTO(
					usuario.usuarioId,
					requestDTO.obligatorios,
					requestDTO.opcionales
				)
			)

			return salida.habitos.map(habito => this.aResponse(habito))
		}catch(error){
			return StatusServer.getStatus(
				StatusServer.INVALID,
				error instanceof Error ? error.message : error
			)
		}
	}

	@Post()
	async crear(
		@UsuarioAutenticado() usuario : UsuarioPeticion,
		@Body() requestDTO : CrearHabitoRequestDTO
	) : Promise<HabitoResponseDTO | ErrorDTOResponse>{
		try{
			const salida = await this.crearHabitoUseCase.execute(
				new CrearHabitoUseCaseInputDTO(
					usuario.usuarioId,
					requestDTO.nombre,
					requestDTO.icono,
					requestDTO.color,
					requestDTO.privado === true,
					requestDTO.recordatorio ?? null,
					requestDTO.frecuencia ?? FRECUENCIA_DIARIA
				)
			)

			return this.aResponse(salida.habito)
		}catch(error){
			return StatusServer.getStatus(
				StatusServer.INVALID,
				error instanceof Error ? error.message : error
			)
		}
	}

	@Patch(":habitoId")
	async actualizar(
		@UsuarioAutenticado() usuario : UsuarioPeticion,
		@Param("habitoId") habitoId : string,
		@Body() requestDTO : ActualizarHabitoRequestDTO
	) : Promise<HabitoResponseDTO | ErrorDTOResponse>{
		try{
			const salida = await this.actualizarHabitoUseCase.execute(
				new ActualizarHabitoUseCaseInputDTO(
					usuario.usuarioId,
					habitoId,
					requestDTO.nombre,
					requestDTO.icono,
					requestDTO.color,
					// Sin aplastar a false: undefined significa "no tocar la
					// bandera", no "hazlo publico".
					requestDTO.privado,
					requestDTO.recordatorio,
					requestDTO.frecuencia
				)
			)

			return this.aResponse(salida.habito)
		}catch(error){
			return StatusServer.getStatus(
				StatusServer.INVALID,
				error instanceof Error ? error.message : error
			)
		}
	}

	@Post(":habitoId/archivar")
	async archivar(
		@UsuarioAutenticado() usuario : UsuarioPeticion,
		@Param("habitoId") habitoId : string
	) : Promise<{ archivado : boolean } | ErrorDTOResponse>{
		try{
			await this.archivarHabitoUseCase.execute(
				new ArchivarHabitoUseCaseInputDTO(usuario.usuarioId, habitoId)
			)

			return { archivado : true }
		}catch(error){
			return StatusServer.getStatus(
				StatusServer.INVALID,
				error instanceof Error ? error.message : error
			)
		}
	}
}
