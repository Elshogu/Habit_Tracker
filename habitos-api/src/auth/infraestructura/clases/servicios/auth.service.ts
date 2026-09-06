import { IQuery } from "@/shared/aplicacion/interfaces/query.interface"
import { FechaHabito } from "@/shared/dominio/clases/fecha-habito"
import { IMongoRepositorio } from "@/shared/infraestructura/interfaces/mongo/mongo-repositorio.interface"
import { UsuarioAutenticadoDTO } from "@/src/auth/aplicacion/clases/dtos/usuario-autenticado.dto"
import { UsuarioLoggedDTO } from "@/src/auth/aplicacion/clases/dtos/usuario-logged.dto"
import { IAuthService } from "@/src/auth/aplicacion/interfaces/servicios/auth.service.interface"
import { SesionDocumento } from "@/shared/infraestructura/clases/dtos/documentos/sesion.documento"
import { UsuarioDocumento } from "@/shared/infraestructura/clases/dtos/documentos/usuario.documento"
import { IdentidadDTO } from "@/src/auth/infraestructura/clases/dtos/servicios/identidad.dto"
import { AuthServiceInfraEx } from "@/src/auth/infraestructura/clases/excepciones/servicios/auth.service.infra.ex"
import { SesionCrearInput } from "@/src/auth/infraestructura/clases/repositorios/sesion-crear.repository"
import { SesionRevocarInput } from "@/src/auth/infraestructura/clases/repositorios/sesion-revocar.repository"
import { SesionRotarInput } from "@/src/auth/infraestructura/clases/repositorios/sesion-rotar.repository"
import { SesionesRevocarUsuarioInput } from "@/src/auth/infraestructura/clases/repositorios/sesiones-revocar-usuario.repository"
import { IIdentidadService } from "@/src/auth/infraestructura/interfaces/servicios/identidad.service.interface"
import { ITokenService } from "@/src/auth/infraestructura/interfaces/servicios/token.service.interface"
import { Inject, Injectable } from "@nestjs/common"

@Injectable()
export class AuthService implements IAuthService{
	constructor(
		@Inject("IIdentidadService")
			private identidadService : IIdentidadService,
		@Inject("ITokenService")
			private tokenService : ITokenService,
		@Inject("IUsuarioUpsertRepository")
			private usuarioUpsertRepository : IMongoRepositorio<IdentidadDTO, UsuarioDocumento>,
		@Inject("ISesionCrearRepository")
			private sesionCrearRepository : IMongoRepositorio<SesionCrearInput, void>,
		@Inject("ISesionRotarRepository")
			private sesionRotarRepository : IMongoRepositorio<SesionRotarInput, SesionDocumento | null>,
		@Inject("ISesionRevocarRepository")
			private sesionRevocarRepository : IMongoRepositorio<SesionRevocarInput, void>,
		@Inject("ISesionesRevocarUsuarioRepository")
			private sesionesRevocarUsuarioRepository : IMongoRepositorio<SesionesRevocarUsuarioInput, void>,
		@Inject("ISesionPorRefreshQuery")
			private sesionPorRefreshQuery : IQuery<string, SesionDocumento | null>,
		@Inject("IUsuarioPorIdQuery")
			private usuarioPorIdQuery : IQuery<string, UsuarioDocumento | null>
	){}

	async Login(idToken : string, dispositivo : string) : Promise<UsuarioLoggedDTO>{
		const identidad = await this.identidadService.Verificar(idToken)

		const usuario = await this.usuarioUpsertRepository.Execute(identidad)

		return await this.AbrirSesion(usuario, dispositivo)
	}

	async Refrescar(refreshToken : string, dispositivo : string) : Promise<UsuarioLoggedDTO>{
		const hashAnterior = this.tokenService.HashRefresh(refreshToken)
		const refreshNuevo = this.tokenService.GenerarRefresh()

		const sesion = await this.sesionRotarRepository.Execute({
			hashAnterior,
			hashNuevo : this.tokenService.HashRefresh(refreshNuevo),
			expiraEn : this.tokenService.FechaExpiracionRefresh()
		})

		if(!sesion){
			await this.ReaccionarATokenReutilizado(hashAnterior)

			throw new AuthServiceInfraEx("El refresh token no es válido o ya venció")
		}

		const usuario = await this.usuarioPorIdQuery.obtener(sesion.usuarioId.toHexString())

		if(!usuario){ throw new AuthServiceInfraEx("La sesión apunta a un usuario que ya no existe") }

		const accessToken = await this.tokenService.FirmarAcceso(
			usuario._id.toHexString(),
			usuario.correo
		)

		return this.ArmarUsuarioLogged(usuario, accessToken, refreshNuevo)
	}

	async CerrarSesion(refreshToken : string) : Promise<void>{
		await this.sesionRevocarRepository.Execute({
			refreshTokenHash : this.tokenService.HashRefresh(refreshToken)
		})
	}

	async ValidarUsuario(accessToken : string) : Promise<UsuarioAutenticadoDTO>{
		const payload = await this.tokenService.VerificarAcceso(accessToken)

		// La firma valida no basta: un access token de una cuenta ya borrada
		// sigue siendo criptográficamente correcto hasta que expira, y con él se
		// podían crear hábitos y registros a nombre de un usuario inexistente.
		// Cuesta una lectura por _id en cada petición, que es el precio de que
		// borrar la cuenta surta efecto en el acto.
		const usuario = await this.usuarioPorIdQuery.obtener(payload.sub)

		if(!usuario){ throw new AuthServiceInfraEx("La cuenta ya no existe") }

		return new UsuarioAutenticadoDTO(payload.sub, payload.correo)
	}

	private async AbrirSesion(
		usuario : UsuarioDocumento,
		dispositivo : string
	) : Promise<UsuarioLoggedDTO>{
		const usuarioId = usuario._id.toHexString()

		const accessToken = await this.tokenService.FirmarAcceso(usuarioId, usuario.correo)
		const refreshToken = this.tokenService.GenerarRefresh()

		await this.sesionCrearRepository.Execute({
			usuarioId,
			refreshTokenHash : this.tokenService.HashRefresh(refreshToken),
			dispositivo,
			expiraEn : this.tokenService.FechaExpiracionRefresh()
		})

		return this.ArmarUsuarioLogged(usuario, accessToken, refreshToken)
	}

	// El hash no abrió sesión viva. Si además existe, es un token ya rotado que
	// alguien volvió a presentar: se cierran todas las sesiones.
	private async ReaccionarATokenReutilizado(hash : string) : Promise<void>{
		const sesionVieja = await this.sesionPorRefreshQuery.obtener(hash)

		if(!sesionVieja){ return }

		await this.sesionesRevocarUsuarioRepository.Execute({
			usuarioId : sesionVieja.usuarioId.toHexString()
		})
	}

	private ArmarUsuarioLogged(
		usuario : UsuarioDocumento,
		accessToken : string,
		refreshToken : string
	) : UsuarioLoggedDTO{
		// El mes de los obligatorios vigentes se compara contra el mes actual:
		// si ya cambió, la app tiene que mostrar el cierre de mes antes de
		// dejar marcar nada.
		const cierreMesPendiente = usuario.onboardingCompletado
			&& usuario.mesObligatoriosVigente !== FechaHabito.mesActualUTC()

		return new UsuarioLoggedDTO(
			usuario._id.toHexString(),
			usuario.nombre,
			usuario.correo,
			usuario.fotoUrl,
			accessToken,
			refreshToken,
			!usuario.onboardingCompletado,
			cierreMesPendiente
		)
	}
}
