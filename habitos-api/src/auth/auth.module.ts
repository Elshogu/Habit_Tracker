import appConfig from "@/shared/infraestructura/config/app-config"
import { SharedModule } from "@/shared/shared.module"
import { CerrarSesionUseCase } from "@/src/auth/aplicacion/clases/casosUso/cerrar-sesion.use-case"
import { IniciarSesionGoogleUseCase } from "@/src/auth/aplicacion/clases/casosUso/iniciar-sesion-google.use-case"
import { RefrescarSesionUseCase } from "@/src/auth/aplicacion/clases/casosUso/refrescar-sesion.use-case"
import { SesionPorRefreshQuery } from "@/src/auth/infraestructura/clases/consultas/sesion-por-refresh.query"
import { UsuarioPorIdQuery } from "@/src/auth/infraestructura/clases/consultas/usuario-por-id.query"
import { SesionCrearRepository } from "@/src/auth/infraestructura/clases/repositorios/sesion-crear.repository"
import { SesionRevocarRepository } from "@/src/auth/infraestructura/clases/repositorios/sesion-revocar.repository"
import { SesionRotarRepository } from "@/src/auth/infraestructura/clases/repositorios/sesion-rotar.repository"
import { SesionesRevocarUsuarioRepository } from "@/src/auth/infraestructura/clases/repositorios/sesiones-revocar-usuario.repository"
import { UsuarioUpsertRepository } from "@/src/auth/infraestructura/clases/repositorios/usuario-upsert.repository"
import { AuthService } from "@/src/auth/infraestructura/clases/servicios/auth.service"
import { IdentidadDemoService } from "@/src/auth/infraestructura/clases/servicios/identidad-demo.service"
import { IdentidadGoogleService } from "@/src/auth/infraestructura/clases/servicios/identidad-google.service"
import { TokenService } from "@/src/auth/infraestructura/clases/servicios/token.service"
import { AuthController } from "@/src/auth/presentacion/controladores/auth.controller"
import { Module } from "@nestjs/common"
import { JwtModule } from "@nestjs/jwt"

/**
 * AUTH_PROVEEDOR decide contra qué se verifica la identidad:
 *
 * - "google" : id_token real, firma validada contra las llaves de Google.
 * - "demo"   : identidad ficticia, para desarrollar la app sin credenciales de
 *              Google Cloud. IdentidadDemoService se niega a construirse si
 *              APP_ENV=prod.
 *
 * Sólo cambia la implementación detrás de "IIdentidadService"; el caso de uso,
 * el guard y el controlador no se enteran.
*/
const ES_AUTH_DEMO = appConfig.auth.proveedor === "demo"

@Module({
	controllers : [ AuthController ],
	providers : [
		// consultas
		{ provide : "IUsuarioPorIdQuery", useClass : UsuarioPorIdQuery },
		{ provide : "ISesionPorRefreshQuery", useClass : SesionPorRefreshQuery },
		// repositorios
		{ provide : "IUsuarioUpsertRepository", useClass : UsuarioUpsertRepository },
		{ provide : "ISesionCrearRepository", useClass : SesionCrearRepository },
		{ provide : "ISesionRotarRepository", useClass : SesionRotarRepository },
		{ provide : "ISesionRevocarRepository", useClass : SesionRevocarRepository },
		{ provide : "ISesionesRevocarUsuarioRepository", useClass : SesionesRevocarUsuarioRepository },
		// casos de uso
		{ provide : "IIniciarSesionGoogleUseCase", useClass : IniciarSesionGoogleUseCase },
		{ provide : "IRefrescarSesionUseCase", useClass : RefrescarSesionUseCase },
		{ provide : "ICerrarSesionUseCase", useClass : CerrarSesionUseCase },
		// servicios
		{ provide : "IAuthService", useClass : AuthService },
		{ provide : "ITokenService", useClass : TokenService },
		{
			provide : "IIdentidadService",
			useClass : ES_AUTH_DEMO ? IdentidadDemoService : IdentidadGoogleService
		}
	],
	imports : [
		SharedModule,
		JwtModule.register({
			global : false,
			secret : appConfig.auth.jwtSecret,
			signOptions : { expiresIn : appConfig.auth.jwtMinutosVigencia * 60 }
		})
	],
	exports : [ "IAuthService" ]
})
export class AuthModule{}
