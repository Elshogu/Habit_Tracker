import { CrearIndices } from "@/shared/infraestructura/clases/mongo/mongo-indices"
import { MONGO_CLIENT, MONGO_DATABASE } from "@/shared/infraestructura/clases/mongo/mongo.tokens"
import appConfig from "@/shared/infraestructura/config/app-config"
import { DynamicModule, Global, Inject, Module, OnApplicationShutdown } from "@nestjs/common"
import { Db, MongoClient } from "mongodb"

const MENSAJE_SIN_URI =
	"Falta MONGO_URI. Copia .env.example a .env y pon la cadena de conexión de " +
	"tu cluster de MongoDB Atlas."

/**
 * Ocupa el lugar de DatabaseModule (TypeORM) en la plantilla de web_tickets.
 *
 * Abre un único MongoClient para todo el proceso: el driver ya trae su propio
 * pool de conexiones, así que crear uno por petición sería más lento, no más
 * seguro.
*/
@Global()
@Module({})
export class MongoModule implements OnApplicationShutdown{
	constructor(
		@Inject(MONGO_CLIENT)
			private cliente : MongoClient
	){}

	static forRoot() : DynamicModule{
		return {
			module : MongoModule,
			providers : [
				{
					provide : MONGO_CLIENT,
					useFactory : async () : Promise<MongoClient> => {
						if(!appConfig.mongo.uri){ throw new Error(MENSAJE_SIN_URI) }

						const cliente = new MongoClient(appConfig.mongo.uri, {
							serverSelectionTimeoutMS : appConfig.mongo.timeoutMs,
							// Atlas exige TLS; dejarlo explícito evita que una
							// cadena de conexión mal copiada baje a texto claro.
							tls : appConfig.mongo.uri.startsWith("mongodb+srv://"),
							retryWrites : true
						})

						await cliente.connect()

						await CrearIndices(cliente.db(appConfig.mongo.database))

						return cliente
					}
				},
				{
					provide : MONGO_DATABASE,
					inject : [ MONGO_CLIENT ],
					useFactory : (cliente : MongoClient) : Db =>
						cliente.db(appConfig.mongo.database)
				}
			],
			exports : [ MONGO_CLIENT, MONGO_DATABASE ]
		}
	}

	async onApplicationShutdown() : Promise<void>{
		await this.cliente.close()
	}
}
