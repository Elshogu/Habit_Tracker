import { SharedModule } from "@/shared/shared.module"
import { EliminarCuentaUseCase } from "@/src/perfil/aplicacion/clases/casosUso/eliminar-cuenta.use-case"
import { ExportarDatosUseCase } from "@/src/perfil/aplicacion/clases/casosUso/exportar-datos.use-case"
import { ActualizarPerfilUseCase } from "@/src/perfil/aplicacion/clases/casosUso/actualizar-perfil.use-case"
import { EmblemasUsuarioQuery } from "@/src/perfil/infraestructura/clases/consultas/emblemas-usuario.query"
import { ExportacionHabitosQuery } from "@/src/perfil/infraestructura/clases/consultas/exportacion-habitos.query"
import { ExportacionRegistrosQuery } from "@/src/perfil/infraestructura/clases/consultas/exportacion-registros.query"
import { PerfilQuery } from "@/src/perfil/infraestructura/clases/consultas/perfil.query"
import { CuentaEliminarRepository } from "@/src/perfil/infraestructura/clases/repositorios/cuenta-eliminar.repository"
import { PerfilActualizarRepository } from "@/src/perfil/infraestructura/clases/repositorios/perfil-actualizar.repository"
import { UsuarioActualizarMesObligatoriosRepository } from "@/src/perfil/infraestructura/clases/repositorios/usuario-actualizar-mes-obligatorios.repository"
import { UsuarioMarcarOnboardingRepository } from "@/src/perfil/infraestructura/clases/repositorios/usuario-marcar-onboarding.repository"
import { PerfilController } from "@/src/perfil/presentacion/controladores/perfil.controller"
import { Module } from "@nestjs/common"

// Dueña de la colección "usuarios" fuera del login. Habitos y cierreMes la
// importan en vez de escribir en usuarios por su cuenta.
@Module({
	controllers : [ PerfilController ],
	providers : [
		// consultas
		{ provide : "IPerfilQuery", useClass : PerfilQuery },
		{ provide : "IEmblemasUsuarioQuery", useClass : EmblemasUsuarioQuery },
		{ provide : "IExportacionHabitosQuery", useClass : ExportacionHabitosQuery },
		{ provide : "IExportacionRegistrosQuery", useClass : ExportacionRegistrosQuery },
		// repositorios
		{ provide : "IPerfilActualizarRepository", useClass : PerfilActualizarRepository },
		{ provide : "ICuentaEliminarRepository", useClass : CuentaEliminarRepository },
		{ provide : "IUsuarioMarcarOnboardingRepository", useClass : UsuarioMarcarOnboardingRepository },
		{
			provide : "IUsuarioActualizarMesObligatoriosRepository",
			useClass : UsuarioActualizarMesObligatoriosRepository
		},
		// casos de uso
		{ provide : "IActualizarPerfilUseCase", useClass : ActualizarPerfilUseCase },
		{ provide : "IEliminarCuentaUseCase", useClass : EliminarCuentaUseCase },
		{ provide : "IExportarDatosUseCase", useClass : ExportarDatosUseCase }
	],
	imports : [ SharedModule ],
	exports : [
		"IPerfilQuery",
		"IUsuarioMarcarOnboardingRepository",
		"IUsuarioActualizarMesObligatoriosRepository"
	]
})
export class PerfilModule{}
