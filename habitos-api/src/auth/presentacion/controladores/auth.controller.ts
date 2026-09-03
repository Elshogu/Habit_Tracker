import { ErrorDTOResponse } from "@/shared/presentacion/clases/dtos/respuesta/error.dto.response"
import { CerrarSesionUseCaseInputDTO } from "@/src/auth/aplicacion/clases/dtos/casosUso/cerrarSesion/cerrar-sesion.use-case.input.dto"
import { IniciarSesionGoogleUseCaseInputDTO } from "@/src/auth/aplicacion/clases/dtos/casosUso/iniciarSesionGoogle/iniciar-sesion-google.use-case.input.dto"
import { RefrescarSesionUseCaseInputDTO } from "@/src/auth/aplicacion/clases/dtos/casosUso/refrescarSesion/refrescar-sesion.use-case.input.dto"
import { UsuarioLoggedDTO } from "@/src/auth/aplicacion/clases/dtos/usuario-logged.dto"
import { ICerrarSesionUseCase } from "@/src/auth/aplicacion/interfaces/casosUso/cerrar-sesion.use-case.interface"
import { IIniciarSesionGoogleUseCase } from "@/src/auth/aplicacion/interfaces/casosUso/iniciar-sesion-google.use-case.interface"
import { IRefrescarSesionUseCase } from "@/src/auth/aplicacion/interfaces/casosUso/refrescar-sesion.use-case.interface"
import { Public } from "@/src/auth/infraestructura/decorators/public-autenticacion-guard.decorator"
import { CerrarSesionRequestDTO } from "@/src/auth/presentacion/dtos/peticion/cerrar-sesion.request.dto"
import { GoogleLoginRequestDTO } from "@/src/auth/presentacion/dtos/peticion/google-login.request.dto"
import { RefrescarSesionRequestDTO } from "@/src/auth/presentacion/dtos/peticion/refrescar-sesion.request.dto"
import { SesionResponseDTO } from "@/src/auth/presentacion/dtos/respuesta/sesion.response.dto"
import { Body, Controller, Inject, Post } from "@nestjs/common"
import { Throttle } from "@nestjs/throttler"
import { StatusServer } from "http-status-pro"

const DISPOSITIVO_POR_DEFECTO = "desconocido"

@Controller("auth")
export class AuthController{
	constructor(
		@Inject("IIniciarSesionGoogleUseCase")
			private iniciarSesionGoogleUseCase : IIniciarSesionGoogleUseCase,
		@Inject("IRefrescarSesionUseCase")
			private refrescarSesionUseCase : IRefrescarSesionUseCase,
		@Inject("ICerrarSesionUseCase")
			private cerrarSesionUseCase : ICerrarSesionUseCase
	){}

	private aResponse(usuarioLogged : UsuarioLoggedDTO) : SesionResponseDTO{
		return new SesionResponseDTO(
			usuarioLogged.usuarioId,
			usuarioLogged.nombre,
			usuarioLogged.correo,
			usuarioLogged.fotoUrl,
			usuarioLogged.accessToken,
			usuarioLogged.refreshToken,
			usuarioLogged.requiereOnboarding,
			usuarioLogged.cierreMesPendiente
		)
	}

	@Public()
	@Throttle({ auth : { limit : 20, ttl : 60000 } })
	@Post("google")
	async iniciarSesionGoogle(
		@Body() requestDTO : GoogleLoginRequestDTO
	) : Promise<SesionResponseDTO | ErrorDTOResponse>{
		try{
			const salida = await this.iniciarSesionGoogleUseCase.execute(
				new IniciarSesionGoogleUseCaseInputDTO(
					requestDTO.idToken,
					requestDTO.dispositivo ?? DISPOSITIVO_POR_DEFECTO
				)
			)

			return this.aResponse(salida.usuarioLogged)
		}catch(error){
			return StatusServer.getStatus(
				StatusServer.INVALID,
				error instanceof Error ? error.message : error
			)
		}
	}

	@Public()
	@Throttle({ auth : { limit : 20, ttl : 60000 } })
	@Post("refresh")
	async refrescar(
		@Body() requestDTO : RefrescarSesionRequestDTO
	) : Promise<SesionResponseDTO | ErrorDTOResponse>{
		try{
			const salida = await this.refrescarSesionUseCase.execute(
				new RefrescarSesionUseCaseInputDTO(
					requestDTO.refreshToken,
					requestDTO.dispositivo ?? DISPOSITIVO_POR_DEFECTO
				)
			)

			return this.aResponse(salida.usuarioLogged)
		}catch(error){
			return StatusServer.getStatus(
				StatusServer.INVALID,
				error instanceof Error ? error.message : error
			)
		}
	}

	@Public()
	@Post("logout")
	async cerrarSesion(
		@Body() requestDTO : CerrarSesionRequestDTO
	) : Promise<{ cerrada : boolean } | ErrorDTOResponse>{
		try{
			await this.cerrarSesionUseCase.execute(
				new CerrarSesionUseCaseInputDTO(requestDTO.refreshToken)
			)

			return { cerrada : true }
		}catch(error){
			return StatusServer.getStatus(
				StatusServer.INVALID,
				error instanceof Error ? error.message : error
			)
		}
	}
}
