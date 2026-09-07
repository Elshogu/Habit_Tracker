import { IQuery } from "@/shared/aplicacion/interfaces/query.interface"
import { ErrorDTOResponse } from "@/shared/presentacion/clases/dtos/respuesta/error.dto.response"
import {
	UsuarioAutenticado,
	UsuarioPeticion
} from "@/shared/presentacion/decorators/usuario-autenticado.decorator"
import { EliminarAmigoUseCaseInputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/eliminarAmigo/eliminar-amigo.use-case.input.dto"
import { EnviarSolicitudUseCaseInputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/enviarSolicitud/enviar-solicitud.use-case.input.dto"
import { EnviarToqueUseCaseInputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/enviarToque/enviar-toque.use-case.input.dto"
import { ListarToquesUseCaseInputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/listarToques/listar-toques.use-case.input.dto"
import { ListarAmigosUseCaseInputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/listarAmigos/listar-amigos.use-case.input.dto"
import { ObtenerAmigoUseCaseInputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/obtenerAmigo/obtener-amigo.use-case.input.dto"
import { ObtenerCodigoUseCaseInputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/obtenerCodigo/obtener-codigo.use-case.input.dto"
import { ResponderSolicitudUseCaseInputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/responderSolicitud/responder-solicitud.use-case.input.dto"
import { IEliminarAmigoUseCase } from "@/src/amigos/aplicacion/interfaces/casosUso/eliminar-amigo.use-case.interface"
import { IEnviarSolicitudUseCase } from "@/src/amigos/aplicacion/interfaces/casosUso/enviar-solicitud.use-case.interface"
import { IEnviarToqueUseCase } from "@/src/amigos/aplicacion/interfaces/casosUso/enviar-toque.use-case.interface"
import { IListarToquesUseCase } from "@/src/amigos/aplicacion/interfaces/casosUso/listar-toques.use-case.interface"
import { IListarAmigosUseCase } from "@/src/amigos/aplicacion/interfaces/casosUso/listar-amigos.use-case.interface"
import { IObtenerAmigoUseCase } from "@/src/amigos/aplicacion/interfaces/casosUso/obtener-amigo.use-case.interface"
import { IObtenerCodigoUseCase } from "@/src/amigos/aplicacion/interfaces/casosUso/obtener-codigo.use-case.interface"
import { IResponderSolicitudUseCase } from "@/src/amigos/aplicacion/interfaces/casosUso/responder-solicitud.use-case.interface"
import { EnviarSolicitudRequestDTO } from "@/src/amigos/presentacion/dtos/peticion/enviar-solicitud.request.dto"
import { EnviarToqueRequestDTO } from "@/src/amigos/presentacion/dtos/peticion/enviar-toque.request.dto"
import { ResponderSolicitudRequestDTO } from "@/src/amigos/presentacion/dtos/peticion/responder-solicitud.request.dto"
import {
	AmigoResponseDTO,
	AmigosResponseDTO,
	CodigoAmigoResponseDTO,
	DetalleAmigoResponseDTO,
	HabitoAmigoResponseDTO,
	SolicitudResponseDTO,
	ToqueResponseDTO,
	ToquesResponseDTO
} from "@/src/amigos/presentacion/dtos/respuesta/amigos.response.dto"
import {
	Body,
	Controller,
	Delete,
	Get,
	Inject,
	Param,
	Post
} from "@nestjs/common"
import { StatusServer } from "http-status-pro"

@Controller("amigos")
export class AmigosController{
	constructor(
		@Inject("IObtenerCodigoUseCase")
			private obtenerCodigoUseCase : IObtenerCodigoUseCase,
		@Inject("IListarAmigosUseCase")
			private listarAmigosUseCase : IListarAmigosUseCase,
		@Inject("IEnviarSolicitudUseCase")
			private enviarSolicitudUseCase : IEnviarSolicitudUseCase,
		@Inject("IResponderSolicitudUseCase")
			private responderSolicitudUseCase : IResponderSolicitudUseCase,
		@Inject("IEliminarAmigoUseCase")
			private eliminarAmigoUseCase : IEliminarAmigoUseCase,
		@Inject("IObtenerAmigoUseCase")
			private obtenerAmigoUseCase : IObtenerAmigoUseCase,
		@Inject("ISolicitudesPendientesQuery")
			private solicitudesPendientesQuery : IQuery<string, number>,
		@Inject("IToquesSinVerQuery")
			private toquesSinVerQuery : IQuery<string, number>,
		@Inject("IEnviarToqueUseCase")
			private enviarToqueUseCase : IEnviarToqueUseCase,
		@Inject("IListarToquesUseCase")
			private listarToquesUseCase : IListarToquesUseCase
	){}

	// Solo el conteo, para el globo del avatar en Inicio.
	@Get("pendientes")
	async pendientes(
		@UsuarioAutenticado() usuario : UsuarioPeticion
	) : Promise<{ total : number, toques : number } | ErrorDTOResponse>{
		try{
			// `total` sigue significando lo mismo que antes: una app ya
			// instalada lo lee igual y no se entera de que hay un campo nuevo.
			const [ total, toques ] = await Promise.all([
				this.solicitudesPendientesQuery.obtener(usuario.usuarioId),
				this.toquesSinVerQuery.obtener(usuario.usuarioId)
			])

			return { total, toques }
		}catch(error){
			return StatusServer.getStatus(
				StatusServer.INVALID,
				error instanceof Error ? error.message : error
			)
		}
	}

	@Get("codigo")
	async codigo(
		@UsuarioAutenticado() usuario : UsuarioPeticion
	) : Promise<CodigoAmigoResponseDTO | ErrorDTOResponse>{
		try{
			const salida = await this.obtenerCodigoUseCase.execute(
				new ObtenerCodigoUseCaseInputDTO(usuario.usuarioId)
			)

			return new CodigoAmigoResponseDTO(salida.codigo)
		}catch(error){
			return StatusServer.getStatus(
				StatusServer.INVALID,
				error instanceof Error ? error.message : error
			)
		}
	}

	@Get()
	async listar(
		@UsuarioAutenticado() usuario : UsuarioPeticion
	) : Promise<AmigosResponseDTO | ErrorDTOResponse>{
		try{
			const salida = await this.listarAmigosUseCase.execute(
				new ListarAmigosUseCaseInputDTO(usuario.usuarioId)
			)

			return new AmigosResponseDTO(
				salida.amigos.map(amigo => new AmigoResponseDTO(
					amigo.amistadId,
					amigo.usuarioId,
					amigo.nombre,
					amigo.fotoUrl,
					amigo.mejorRacha,
					amigo.habitosVisibles,
					amigo.amigosDesde
				)),
				salida.solicitudes.map(solicitud => new SolicitudResponseDTO(
					solicitud.solicitudId,
					solicitud.usuarioId,
					solicitud.nombre,
					solicitud.fotoUrl,
					solicitud.recibidaEn
				))
			)
		}catch(error){
			return StatusServer.getStatus(
				StatusServer.INVALID,
				error instanceof Error ? error.message : error
			)
		}
	}

	// ANTES de @Get(":amistadId") a propósito: si fuera después, Nest tomaría
	// "toques" como un id de amistad y esta ruta no se alcanzaría nunca.
	//
	// Leerlos los marca como vistos: abrir la lista ES enterarse.
	@Get("toques")
	async toques(
		@UsuarioAutenticado() usuario : UsuarioPeticion
	) : Promise<ToquesResponseDTO | ErrorDTOResponse>{
		try{
			const salida = await this.listarToquesUseCase.execute(
				new ListarToquesUseCaseInputDTO(usuario.usuarioId)
			)

			return new ToquesResponseDTO(
				salida.toques.map(toque => new ToqueResponseDTO(
					toque.toqueId,
					toque.deUsuarioId,
					toque.nombre,
					toque.fotoUrl,
					toque.tipo,
					toque.creadoEn,
					toque.visto
				))
			)
		}catch(error){
			return StatusServer.getStatus(
				StatusServer.INVALID,
				error instanceof Error ? error.message : error
			)
		}
	}

	// La ficha de un amigo. El permiso se comprueba dentro del caso de uso, que
	// solo encuentra la amistad si quien pregunta es participante de ella.
	@Get(":amistadId")
	async detalle(
		@UsuarioAutenticado() usuario : UsuarioPeticion,
		@Param("amistadId") amistadId : string
	) : Promise<DetalleAmigoResponseDTO | ErrorDTOResponse>{
		try{
			const salida = await this.obtenerAmigoUseCase.execute(
				new ObtenerAmigoUseCaseInputDTO(usuario.usuarioId, amistadId)
			)

			return new DetalleAmigoResponseDTO(
				salida.amigo.amistadId,
				salida.amigo.usuarioId,
				salida.amigo.nombre,
				salida.amigo.fotoUrl,
				salida.amigo.amigosDesde,
				salida.amigo.mejorRacha,
				salida.amigo.diasCumplidos,
				salida.amigo.habitos.map(habito => new HabitoAmigoResponseDTO(
					habito.habitoId,
					habito.nombre,
					habito.icono,
					habito.color,
					habito.rachaActual,
					habito.mejorRacha,
					habito.diasCumplidos
				))
			)
		}catch(error){
			return StatusServer.getStatus(
				StatusServer.INVALID,
				error instanceof Error ? error.message : error
			)
		}
	}

	// `enviado : false` no es un fallo: es el toque del día que ya estaba
	// puesto. El teléfono lo dice sin pintar nada en rojo.
	@Post(":amistadId/toques")
	async enviarToque(
		@UsuarioAutenticado() usuario : UsuarioPeticion,
		@Param("amistadId") amistadId : string,
		@Body() requestDTO : EnviarToqueRequestDTO
	) : Promise<{ enviado : boolean, nombre : string } | ErrorDTOResponse>{
		try{
			const salida = await this.enviarToqueUseCase.execute(
				new EnviarToqueUseCaseInputDTO(usuario.usuarioId, amistadId, requestDTO.tipo)
			)

			return { enviado : salida.enviado, nombre : salida.nombre }
		}catch(error){
			return StatusServer.getStatus(
				StatusServer.INVALID,
				error instanceof Error ? error.message : error
			)
		}
	}

	@Post("solicitudes")
	async enviarSolicitud(
		@UsuarioAutenticado() usuario : UsuarioPeticion,
		@Body() requestDTO : EnviarSolicitudRequestDTO
	) : Promise<{ solicitudId : string; nombre : string } | ErrorDTOResponse>{
		try{
			const salida = await this.enviarSolicitudUseCase.execute(
				new EnviarSolicitudUseCaseInputDTO(usuario.usuarioId, requestDTO.codigo)
			)

			return { solicitudId : salida.solicitudId, nombre : salida.nombre }
		}catch(error){
			return StatusServer.getStatus(
				StatusServer.INVALID,
				error instanceof Error ? error.message : error
			)
		}
	}

	@Post("solicitudes/:solicitudId")
	async responderSolicitud(
		@UsuarioAutenticado() usuario : UsuarioPeticion,
		@Param("solicitudId") solicitudId : string,
		@Body() requestDTO : ResponderSolicitudRequestDTO
	) : Promise<{ aceptada : boolean } | ErrorDTOResponse>{
		try{
			const salida = await this.responderSolicitudUseCase.execute(
				new ResponderSolicitudUseCaseInputDTO(
					usuario.usuarioId,
					solicitudId,
					requestDTO.aceptar
				)
			)

			return { aceptada : salida.aceptada }
		}catch(error){
			return StatusServer.getStatus(
				StatusServer.INVALID,
				error instanceof Error ? error.message : error
			)
		}
	}

	@Delete(":amistadId")
	async eliminar(
		@UsuarioAutenticado() usuario : UsuarioPeticion,
		@Param("amistadId") amistadId : string
	) : Promise<{ eliminado : boolean } | ErrorDTOResponse>{
		try{
			const salida = await this.eliminarAmigoUseCase.execute(
				new EliminarAmigoUseCaseInputDTO(usuario.usuarioId, amistadId)
			)

			return { eliminado : salida.eliminado }
		}catch(error){
			return StatusServer.getStatus(
				StatusServer.INVALID,
				error instanceof Error ? error.message : error
			)
		}
	}
}
