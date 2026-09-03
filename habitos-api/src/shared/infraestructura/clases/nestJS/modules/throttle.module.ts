import appConfig from "@/shared/infraestructura/config/app-config"
import { Module } from "@nestjs/common"
import { ThrottlerModule } from "@nestjs/throttler"

/**
 * Límite de velocidad global. El grupo "auth" es más estrecho y se aplica con
 * @Throttle({ auth : { ... } }) sobre los endpoints de sesión, que son los que
 * un atacante intentaría martillar.
*/
@Module({
	imports : [
		ThrottlerModule.forRoot({
			throttlers : [
				{
					name : "general",
					ttl : appConfig.limiteVelocidadAPI.ttl,
					limit : appConfig.limiteVelocidadAPI.limit
				},
				{
					name : "auth",
					ttl : appConfig.limiteVelocidadAPI.ttl,
					limit : appConfig.limiteVelocidadAPI.limit
				}
			]
		})
	],
	exports : [
		ThrottlerModule
	],
})
export class ThrottleModule{}
