import { SharedModule } from "@/shared/shared.module"
import { ActualizarPerfilUseCase } from "@/src/perfil/aplicacion/clases/casosUso/actualizar-perfil.use-case"
import { EmblemasUsuarioQuery } from "@/src/perfil/infraestructura/clases/consultas/emblemas-usuario.query"
import { PerfilQuery } from "@/src/perfil/infraestructura/clases/consultas/perfil.query"
import { PerfilActualizarRepository } from "@/src/perfil/infraestructura/clases/repositorios/perfil-actualizar.repository"
import { UsuarioActualizarMesObligatoriosRepository } from "@/src/perfil/infraestructura/clases/repositorios/usuario-actualizar-mes-obligatorios.repository"
import { UsuarioMarcarOnboardingRepository } from "@/src/perfil/infraestructura/clases/repositorios/usuario-marcar-onboarding.repository"
import { PerfilController } from "@/src/perfil/presentacion/controladores/perfil.controller"
import { Module } from "@nestjs/common"

/**
 * Esta feature es la dueña de la colección "usuarios" fuera del login: el
 * perfil, la bandera de onboarding y el mes de obligatorios vigente. Habitos y
 * cierreMes la importan en lugar de escribir en usuarios por su cuenta.
*/
@Module({
	controllers : [ PerfilController ],
	providers : [
		// consultas
		{ provide : "IPerfilQuery", useClass : PerfilQuery },
		{ provide : "IEmblemasUsuarioQuery", useClass : EmblemasUsuarioQuery },
		// repositorios
		{ provide : "IPerfilActualizarRepository", useClass : PerfilActualizarRepository },
		{ provide : "IUsuarioMarcarOnboardingRepository", useClass : UsuarioMarcarOnboardingRepository },
		{
			provide : "IUsuarioActualizarMesObligatoriosRepository",
			useClass : UsuarioActualizarMesObligatoriosRepository
		},
		// casos de uso
		{ provide : "IActualizarPerfilUseCase", useClass : ActualizarPerfilUseCase }
	],
	imports : [ SharedModule ],
	exports : [
		"IPerfilQuery",
		"IUsuarioMarcarOnboardingRepository",
		"IUsuarioActualizarMesObligatoriosRepository"
	]
})
export class PerfilModule{}
