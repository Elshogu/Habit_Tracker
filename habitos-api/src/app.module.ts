import { MongoModule } from "@/shared/infraestructura/clases/nestJS/modules/mongo.module"
import { ThrottleModule } from "@/shared/infraestructura/clases/nestJS/modules/throttle.module"
import { SharedModule } from "@/shared/shared.module"
import { AmigosModule } from "@/src/amigos/amigos.module"
import { AuthModule } from "@/src/auth/auth.module"
import { CierreMesModule } from "@/src/cierreMes/cierre-mes.module"
import { HabitosModule } from "@/src/habitos/habitos.module"
import { PerfilModule } from "@/src/perfil/perfil.module"
import { RegistrosModule } from "@/src/registros/registros.module"
import { AuthGuard } from "@/src/auth/infraestructura/clases/guards/auth.guard"
import { Module } from "@nestjs/common"
import { APP_GUARD } from "@nestjs/core"
import { ThrottlerGuard } from "@nestjs/throttler"

@Module({
	imports : [
		ThrottleModule,
		MongoModule.forRoot(),
		SharedModule,
		AuthModule,
		PerfilModule,
		HabitosModule,
		RegistrosModule,
		CierreMesModule,
		AmigosModule
	],
	providers : [
		{ provide : APP_GUARD, useClass : AuthGuard },
		{ provide : APP_GUARD, useClass : ThrottlerGuard }
	],
})
export class AppModule{}
