import { SharedModule } from "@/shared/shared.module"
import { HabitosModule } from "@/src/habitos/habitos.module"
import { LimpiarDiaUseCase } from "@/src/registros/aplicacion/clases/casosUso/limpiar-dia.use-case"
import { ObtenerEstadisticasUseCase } from "@/src/registros/aplicacion/clases/casosUso/obtener-estadisticas.use-case"
import { MarcarDiaUseCase } from "@/src/registros/aplicacion/clases/casosUso/marcar-dia.use-case"
import { FechasCumplidasQuery } from "@/src/registros/infraestructura/clases/consultas/fechas-cumplidas.query"
import { FechasPerdonadasQuery } from "@/src/registros/infraestructura/clases/consultas/fechas-perdonadas.query"
import { RegistrosUsuarioQuery } from "@/src/registros/infraestructura/clases/consultas/registros-usuario.query"
import { RegistrosMesQuery } from "@/src/registros/infraestructura/clases/consultas/registros-mes.query"
import { EmblemasOtorgarRepository } from "@/src/registros/infraestructura/clases/repositorios/emblemas-otorgar.repository"
import { RegistroLimpiarRepository } from "@/src/registros/infraestructura/clases/repositorios/registro-limpiar.repository"
import { RegistroMarcarRepository } from "@/src/registros/infraestructura/clases/repositorios/registro-marcar.repository"
import { RegistrosController } from "@/src/registros/presentacion/controladores/registros.controller"
import { Module } from "@nestjs/common"

@Module({
	controllers : [ RegistrosController ],
	providers : [
		// consultas
		{ provide : "IRegistrosMesQuery", useClass : RegistrosMesQuery },
		{ provide : "IRegistrosUsuarioQuery", useClass : RegistrosUsuarioQuery },
		{ provide : "IFechasCumplidasQuery", useClass : FechasCumplidasQuery },
		{ provide : "IFechasPerdonadasQuery", useClass : FechasPerdonadasQuery },
		// repositorios
		{ provide : "IRegistroMarcarRepository", useClass : RegistroMarcarRepository },
		{ provide : "IRegistroLimpiarRepository", useClass : RegistroLimpiarRepository },
		{ provide : "IEmblemasOtorgarRepository", useClass : EmblemasOtorgarRepository },
		// casos de uso
		{ provide : "IMarcarDiaUseCase", useClass : MarcarDiaUseCase },
		{ provide : "ILimpiarDiaUseCase", useClass : LimpiarDiaUseCase },
		{ provide : "IObtenerEstadisticasUseCase", useClass : ObtenerEstadisticasUseCase }
	],
	imports : [
		SharedModule,
		HabitosModule
	],
	exports : [
		"IFechasCumplidasQuery",
		"IFechasPerdonadasQuery",
		"IRegistrosMesQuery"
	]
})
export class RegistrosModule{}
