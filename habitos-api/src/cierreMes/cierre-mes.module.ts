import { SharedModule } from "@/shared/shared.module"
import { EstadoCierreMesUseCase } from "@/src/cierreMes/aplicacion/clases/casosUso/estado-cierre-mes.use-case"
import { ResolverCierreMesUseCase } from "@/src/cierreMes/aplicacion/clases/casosUso/resolver-cierre-mes.use-case"
import { CierreMesController } from "@/src/cierreMes/presentacion/controladores/cierre-mes.controller"
import { HabitosModule } from "@/src/habitos/habitos.module"
import { PerfilModule } from "@/src/perfil/perfil.module"
import { RegistrosModule } from "@/src/registros/registros.module"
import { Module } from "@nestjs/common"

@Module({
	controllers : [ CierreMesController ],
	providers : [
		{ provide : "IEstadoCierreMesUseCase", useClass : EstadoCierreMesUseCase },
		{ provide : "IResolverCierreMesUseCase", useClass : ResolverCierreMesUseCase }
	],
	imports : [
		SharedModule,
		PerfilModule,
		HabitosModule,
		RegistrosModule
	]
})
export class CierreMesModule{}
