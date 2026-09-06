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

// AUTH_PROVEEDOR elige la implementación de IIdentidadService: "google" valida
// el id_token real; "demo" inventa identidad y se niega a construirse en prod.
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
			// El algoritmo se fija en los dos lados. Con un secreto simétrico
			// jsonwebtoken ya rechaza "none", pero dejarlo abierto significa que
			// el día que alguien cambie el secreto por una llave pública, la
			// confusión HS/RS pasaría a ser explotable.
			signOptions : {
				expiresIn : appConfig.auth.jwtMinutosVigencia * 60,
				algorithm : "HS256"
			},
			verifyOptions : { algorithms : [ "HS256" ] }
		})
	],
	exports : [ "IAuthService" ]
})
export class AuthModule{}
