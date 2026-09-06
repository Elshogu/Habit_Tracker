import { SharedModule } from "@/shared/shared.module"
import { ActualizarHabitoUseCase } from "@/src/habitos/aplicacion/clases/casosUso/actualizar-habito.use-case"
import { ArchivarHabitoUseCase } from "@/src/habitos/aplicacion/clases/casosUso/archivar-habito.use-case"
import { CompletarOnboardingUseCase } from "@/src/habitos/aplicacion/clases/casosUso/completar-onboarding.use-case"
import { RestaurarHabitoUseCase } from "@/src/habitos/aplicacion/clases/casosUso/restaurar-habito.use-case"
import { CrearHabitoUseCase } from "@/src/habitos/aplicacion/clases/casosUso/crear-habito.use-case"
import { HabitoPorIdQuery } from "@/src/habitos/infraestructura/clases/consultas/habito-por-id.query"
import { HabitosArchivadosQuery } from "@/src/habitos/infraestructura/clases/consultas/habitos-archivados.query"
import { HabitosActivosQuery } from "@/src/habitos/infraestructura/clases/consultas/habitos-activos.query"
import { HabitosObligatoriosMesQuery } from "@/src/habitos/infraestructura/clases/consultas/habitos-obligatorios-mes.query"
import { HabitoActualizarRepository } from "@/src/habitos/infraestructura/clases/repositorios/habito-actualizar.repository"
import { HabitoRestaurarRepository } from "@/src/habitos/infraestructura/clases/repositorios/habito-restaurar.repository"
import { HabitoArchivarRepository } from "@/src/habitos/infraestructura/clases/repositorios/habito-archivar.repository"
import { HabitoVolverOpcionalRepository } from "@/src/habitos/infraestructura/clases/repositorios/habito-volver-opcional.repository"
import { HabitosInsertarRepository } from "@/src/habitos/infraestructura/clases/repositorios/habitos-insertar.repository"
import { HabitosController } from "@/src/habitos/presentacion/controladores/habitos.controller"
import { PerfilModule } from "@/src/perfil/perfil.module"
import { Module } from "@nestjs/common"

@Module({
	controllers : [ HabitosController ],
	providers : [
		// consultas
		{ provide : "IHabitosActivosQuery", useClass : HabitosActivosQuery },
		{ provide : "IHabitoPorIdQuery", useClass : HabitoPorIdQuery },
		{ provide : "IHabitosArchivadosQuery", useClass : HabitosArchivadosQuery },
		{ provide : "IHabitosObligatoriosMesQuery", useClass : HabitosObligatoriosMesQuery },
		// repositorios
		{ provide : "IHabitosInsertarRepository", useClass : HabitosInsertarRepository },
		{ provide : "IHabitoActualizarRepository", useClass : HabitoActualizarRepository },
		{ provide : "IHabitoArchivarRepository", useClass : HabitoArchivarRepository },
		{ provide : "IHabitoRestaurarRepository", useClass : HabitoRestaurarRepository },
		{ provide : "IHabitoVolverOpcionalRepository", useClass : HabitoVolverOpcionalRepository },
		// casos de uso
		{ provide : "ICompletarOnboardingUseCase", useClass : CompletarOnboardingUseCase },
		{ provide : "ICrearHabitoUseCase", useClass : CrearHabitoUseCase },
		{ provide : "IActualizarHabitoUseCase", useClass : ActualizarHabitoUseCase },
		{ provide : "IArchivarHabitoUseCase", useClass : ArchivarHabitoUseCase },
		{ provide : "IRestaurarHabitoUseCase", useClass : RestaurarHabitoUseCase }
	],
	imports : [
		SharedModule,
		PerfilModule
	],
	exports : [
		"IHabitosActivosQuery",
		"IHabitoPorIdQuery",
		"IHabitosObligatoriosMesQuery",
		"IHabitosInsertarRepository",
		"IHabitoArchivarRepository",
		"IHabitoVolverOpcionalRepository"
	]
})
export class HabitosModule{}
