import "dotenv/config"

import appConfig from "@/shared/infraestructura/config/app-config"
import { InicializarConfiguracionGeneral } from "@/shared/infraestructura/config/nest-js-gral-config"
import { AppModule } from "@/src/app.module"
import { NestFactory } from "@nestjs/core"
import { NestExpressApplication } from "@nestjs/platform-express"

const LONGITUD_MINIMA_SECRETO = 32

/**
 * Arrancar sin secreto de JWT, o con uno corto, deja la API firmando tokens
 * que cualquiera puede falsificar. Es mejor no levantar el servicio.
*/
function ValidarConfiguracionCritica() : void{
	if(appConfig.auth.jwtSecret.length < LONGITUD_MINIMA_SECRETO){
		throw new Error(
			"AUTH_JWT_SECRET falta o es demasiado corto (mínimo " +
			`${LONGITUD_MINIMA_SECRETO} caracteres). Genera uno con: ` +
			"node -e \"console.log(require('crypto').randomBytes(48).toString('base64url'))\""
		)
	}

	if(appConfig.app.env === "prod" && appConfig.auth.proveedor !== "google"){
		throw new Error("En producción AUTH_PROVEEDOR tiene que ser google")
	}
}

async function bootstrap(){
	ValidarConfiguracionCritica()

	const app = await NestFactory.create<NestExpressApplication>(AppModule)

	InicializarConfiguracionGeneral(app)

	await app.listen(appConfig.app.port)

	console.log(`Caracol API escuchando en el puerto ${appConfig.app.port}`)
}
bootstrap()
