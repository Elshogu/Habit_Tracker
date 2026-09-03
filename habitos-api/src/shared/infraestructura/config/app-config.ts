import { ValidationPipeOptions } from "@nestjs/common"

type ConfigType = {
	app : {
		env : "prod" | "dev",
		port : number,
		enableCORS : {
			origin : string | string[],
			methods : string,
			allowedHeaders : string
		}
	},
	mongo : {
		uri : string,
		database : string,
		timeoutMs : number
	},
	auth : {
		proveedor : "google" | "demo",
		jwtSecret : string,
		jwtMinutosVigencia : number,
		refreshDiasVigencia : number,
		googleClientIds : string[]
	},
	validationPipesDefaults : ValidationPipeOptions,
	limiteVelocidadAPI : {
		ttl : number,
		limit : number,
		limitAuth : number
	}
}

// "*" es el valor cómodo de desarrollo; en producción se pone la lista real.
const origenesCORS = process.env.APP_CORS_ORIGENES ?? "*"

const listaSeparadaPorComas = (valor : string) : string[] =>
	valor.split(",").map(item => item.trim()).filter(item => item.length > 0)

export default {
	app : {
		env : process.env.APP_ENV ?? "prod",
		port : parseInt(process.env.APP_PORT ?? "5001"),
		enableCORS : {
			origin : origenesCORS === "*" ? "*" : listaSeparadaPorComas(origenesCORS),
			methods : "GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS",
			allowedHeaders : "Origin, X-Requested-With, Content-Type, Accept, Authorization"
		}
	},
	mongo : {
		uri : process.env.MONGO_URI ?? "",
		database : process.env.MONGO_DATABASE ?? "caracol",
		timeoutMs : parseInt(process.env.MONGO_TIMEOUT_MS ?? "8000")
	},
	auth : {
		proveedor : process.env.AUTH_PROVEEDOR ?? "google",
		jwtSecret : process.env.AUTH_JWT_SECRET ?? "",
		jwtMinutosVigencia : parseInt(process.env.AUTH_JWT_MINUTOS_VIGENCIA ?? "60"),
		refreshDiasVigencia : parseInt(process.env.AUTH_REFRESH_DIAS_VIGENCIA ?? "30"),
		googleClientIds : listaSeparadaPorComas(process.env.GOOGLE_CLIENT_IDS ?? "")
	},
	// whitelist descarta las propiedades que no declara el DTO y
	// forbidNonWhitelisted contesta 400 si el cliente manda campos de más:
	// sin esto un cliente podría inyectar "usuarioId" en el body y saltarse
	// el que sale del token.
	validationPipesDefaults : {
		stopAtFirstError : true,
		whitelist : true,
		forbidNonWhitelisted : true,
		transform : true
	},
	limiteVelocidadAPI : {
		ttl : parseInt(process.env.RATE_LIMIT_TTL_MS ?? "60000"),
		limit : parseInt(process.env.RATE_LIMIT_MAX ?? "200"),
		limitAuth : parseInt(process.env.RATE_LIMIT_AUTH_MAX ?? "20")
	}
} as ConfigType
