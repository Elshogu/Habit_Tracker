import appConfig from "@/shared/infraestructura/config/app-config"
import { ValidationPipe, VersioningType } from "@nestjs/common"
import { NestExpressApplication } from "@nestjs/platform-express"
import helmet from "helmet"

/**
 * Configuración general de la API
*/
export function InicializarConfiguracionGeneral(
	app : NestExpressApplication,
	prefijoGlobal = "caracol/api",
	versionAPIDefault = "1"
){
	app.use(helmet())
	app.useBodyParser("json", { limit : "2mb" })
	app.setGlobalPrefix(prefijoGlobal)
	app.enableVersioning({
		type : VersioningType.URI,
		defaultVersion : versionAPIDefault
	})
	app.enableCors(appConfig.app.enableCORS)
	app.useGlobalPipes(new ValidationPipe(appConfig.validationPipesDefaults))
	app.enableShutdownHooks()
}
