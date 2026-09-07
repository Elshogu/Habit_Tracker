import { IQuery } from "@/shared/aplicacion/interfaces/query.interface"
import { FechaHabito } from "@/shared/dominio/clases/fecha-habito"
import { EmblemaDocumento } from "@/shared/infraestructura/clases/dtos/documentos/emblema.documento"
import { UsuarioDocumento } from "@/shared/infraestructura/clases/dtos/documentos/usuario.documento"
import { ErrorDTOResponse } from "@/shared/presentacion/clases/dtos/respuesta/error.dto.response"
import {
	UsuarioAutenticado,
	UsuarioPeticion
} from "@/shared/presentacion/decorators/usuario-autenticado.decorator"
import { ActualizarPerfilUseCaseInputDTO } from "@/src/perfil/aplicacion/clases/dtos/casosUso/actualizarPerfil/actualizar-perfil.use-case.input.dto"
import { EliminarCuentaUseCaseInputDTO } from "@/src/perfil/aplicacion/clases/dtos/casosUso/eliminarCuenta/eliminar-cuenta.use-case.input.dto"
import { ExportarDatosUseCaseInputDTO } from "@/src/perfil/aplicacion/clases/dtos/casosUso/exportarDatos/exportar-datos.use-case.input.dto"
import { IEliminarCuentaUseCase } from "@/src/perfil/aplicacion/interfaces/casosUso/eliminar-cuenta.use-case.interface"
import { IExportarDatosUseCase } from "@/src/perfil/aplicacion/interfaces/casosUso/exportar-datos.use-case.interface"
import { IActualizarPerfilUseCase } from "@/src/perfil/aplicacion/interfaces/casosUso/actualizar-perfil.use-case.interface"
import { ActualizarPerfilRequestDTO } from "@/src/perfil/presentacion/dtos/peticion/actualizar-perfil.request.dto"
import { ExportacionResponseDTO } from "@/src/perfil/presentacion/dtos/respuesta/exportacion.response.dto"
import {
	EmblemaResponseDTO,
	PerfilResponseDTO
} from "@/src/perfil/presentacion/dtos/respuesta/perfil.response.dto"
import { Body, Controller, Delete, Get, Inject, Patch } from "@nestjs/common"
import { StatusServer } from "http-status-pro"

// Sube si cambia la forma del archivo exportado.
const VERSION_EXPORTACION = 1

@Controller("perfil")
export class PerfilController{
	constructor(
		@Inject("IActualizarPerfilUseCase")
			private actualizarPerfilUseCase : IActualizarPerfilUseCase,
		@Inject("IPerfilQuery")
			private perfilQuery : IQuery<string, UsuarioDocumento | null>,
		@Inject("IEmblemasUsuarioQuery")
			private emblemasUsuarioQuery : IQuery<string, EmblemaDocumento[]>,
		@Inject("IEliminarCuentaUseCase")
			private eliminarCuentaUseCase : IEliminarCuentaUseCase,
		@Inject("IExportarDatosUseCase")
			private exportarDatosUseCase : IExportarDatosUseCase
	){}

	@Get()
	async obtener(
		@UsuarioAutenticado() usuario : UsuarioPeticion
	) : Promise<PerfilResponseDTO | ErrorDTOResponse>{
		try{
			const documento = await this.perfilQuery.obtener(usuario.usuarioId)

			if(!documento){
				return StatusServer.getStatus(StatusServer.INVALID, "El usuario no existe")
			}

			const emblemas = await this.emblemasUsuarioQuery.obtener(usuario.usuarioId)

			return new PerfilResponseDTO(
				documento._id.toHexString(),
				documento.nombre,
				documento.correo,
				documento.fotoUrl,
				!documento.onboardingCompletado,
				documento.onboardingCompletado
					&& documento.mesObligatoriosVigente !== FechaHabito.mesActualUTC(),
				documento.mesObligatoriosVigente,
				emblemas.map(emblema => new EmblemaResponseDTO(
					emblema.codigo,
					emblema.habitoId.toHexString(),
					emblema.obtenidoEn.toISOString()
				))
			)
		}catch(error){
			return StatusServer.getStatus(
				StatusServer.INVALID,
				error instanceof Error ? error.message : error
			)
		}
	}

	// Todo lo que se llevaria el borrado de la cuenta, pero para quedarselo. El
	// telefono es quien arma el archivo: aqui solo sale la estructura.
	@Get("exportacion")
	async exportar(
		@UsuarioAutenticado() usuario : UsuarioPeticion
	) : Promise<ExportacionResponseDTO | ErrorDTOResponse>{
		try{
			const salida = await this.exportarDatosUseCase.execute(
				new ExportarDatosUseCaseInputDTO(usuario.usuarioId)
			)

			return new ExportacionResponseDTO(
				VERSION_EXPORTACION,
				salida.generadoEn,
				salida.perfil,
				salida.habitos,
				salida.dias,
				salida.emblemas
			)
		}catch(error){
			return StatusServer.getStatus(
				StatusServer.INVALID,
				error instanceof Error ? error.message : error
			)
		}
	}

	@Patch()
	async actualizar(
		@UsuarioAutenticado() usuario : UsuarioPeticion,
		@Body() requestDTO : ActualizarPerfilRequestDTO
	) : Promise<{ nombre : string, fotoUrl : string } | ErrorDTOResponse>{
		try{
			const salida = await this.actualizarPerfilUseCase.execute(
				new ActualizarPerfilUseCaseInputDTO(
					usuario.usuarioId,
					requestDTO.nombre,
					requestDTO.fotoUrl ?? ""
				)
			)

			return { nombre : salida.nombre, fotoUrl : salida.fotoUrl }
		}catch(error){
			return StatusServer.getStatus(
				StatusServer.INVALID,
				error instanceof Error ? error.message : error
			)
		}
	}

	// Borrado definitivo de la cuenta y de todo lo que cuelga de ella.
	@Delete()
	async eliminar(
		@UsuarioAutenticado() usuario : UsuarioPeticion
	) : Promise<{ eliminada : boolean } | ErrorDTOResponse>{
		try{
			const salida = await this.eliminarCuentaUseCase.execute(
				new EliminarCuentaUseCaseInputDTO(usuario.usuarioId)
			)

			return { eliminada : salida.eliminada }
		}catch(error){
			return StatusServer.getStatus(
				StatusServer.INVALID,
				error instanceof Error ? error.message : error
			)
		}
	}
}
