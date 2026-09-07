import { SharedModule } from "@/shared/shared.module"
import { EliminarAmigoUseCase } from "@/src/amigos/aplicacion/clases/casosUso/eliminar-amigo.use-case"
import { EnviarSolicitudUseCase } from "@/src/amigos/aplicacion/clases/casosUso/enviar-solicitud.use-case"
import { EnviarToqueUseCase } from "@/src/amigos/aplicacion/clases/casosUso/enviar-toque.use-case"
import { ListarToquesUseCase } from "@/src/amigos/aplicacion/clases/casosUso/listar-toques.use-case"
import { ListarAmigosUseCase } from "@/src/amigos/aplicacion/clases/casosUso/listar-amigos.use-case"
import { ObtenerAmigoUseCase } from "@/src/amigos/aplicacion/clases/casosUso/obtener-amigo.use-case"
import { ObtenerCodigoUseCase } from "@/src/amigos/aplicacion/clases/casosUso/obtener-codigo.use-case"
import { ResponderSolicitudUseCase } from "@/src/amigos/aplicacion/clases/casosUso/responder-solicitud.use-case"
import { AmistadEntreQuery } from "@/src/amigos/infraestructura/clases/consultas/amistad-entre.query"
import { AmistadPropiaQuery } from "@/src/amigos/infraestructura/clases/consultas/amistad-propia.query"
import { AmistadesUsuarioQuery } from "@/src/amigos/infraestructura/clases/consultas/amistades-usuario.query"
import { FechasPublicasQuery } from "@/src/amigos/infraestructura/clases/consultas/fechas-publicas.query"
import { SolicitudesPendientesQuery } from "@/src/amigos/infraestructura/clases/consultas/solicitudes-pendientes.query"
import { ToquesRecibidosQuery } from "@/src/amigos/infraestructura/clases/consultas/toques-recibidos.query"
import { ToquesSinVerQuery } from "@/src/amigos/infraestructura/clases/consultas/toques-sin-ver.query"
import { PerfilesPublicosQuery } from "@/src/amigos/infraestructura/clases/consultas/perfiles-publicos.query"
import { UsuarioPorCodigoQuery } from "@/src/amigos/infraestructura/clases/consultas/usuario-por-codigo.query"
import { AmistadAceptarRepository } from "@/src/amigos/infraestructura/clases/repositorios/amistad-aceptar.repository"
import { AmistadCrearRepository } from "@/src/amigos/infraestructura/clases/repositorios/amistad-crear.repository"
import { AmistadEliminarRepository } from "@/src/amigos/infraestructura/clases/repositorios/amistad-eliminar.repository"
import { ToqueCrearRepository } from "@/src/amigos/infraestructura/clases/repositorios/toque-crear.repository"
import { ToquesMarcarVistosRepository } from "@/src/amigos/infraestructura/clases/repositorios/toques-marcar-vistos.repository"
import { UsuarioAsignarCodigoRepository } from "@/src/amigos/infraestructura/clases/repositorios/usuario-asignar-codigo.repository"
import { AmigosController } from "@/src/amigos/presentacion/controladores/amigos.controller"
import { PerfilModule } from "@/src/perfil/perfil.module"
import { Module } from "@nestjs/common"

// Dueña de la colección amistades. Importa PerfilModule por IPerfilQuery en
// vez de leer usuarios por su cuenta.
@Module({
	controllers : [ AmigosController ],
	providers : [
		// consultas
		{ provide : "IUsuarioPorCodigoQuery", useClass : UsuarioPorCodigoQuery },
		{ provide : "IAmistadesUsuarioQuery", useClass : AmistadesUsuarioQuery },
		{ provide : "IAmistadEntreQuery", useClass : AmistadEntreQuery },
		{ provide : "IAmistadPropiaQuery", useClass : AmistadPropiaQuery },
		{ provide : "IPerfilesPublicosQuery", useClass : PerfilesPublicosQuery },
		{ provide : "IFechasPublicasQuery", useClass : FechasPublicasQuery },
		{ provide : "ISolicitudesPendientesQuery", useClass : SolicitudesPendientesQuery },
		{ provide : "IToquesRecibidosQuery", useClass : ToquesRecibidosQuery },
		{ provide : "IToquesSinVerQuery", useClass : ToquesSinVerQuery },
		// repositorios
		{ provide : "IUsuarioAsignarCodigoRepository", useClass : UsuarioAsignarCodigoRepository },
		{ provide : "IToqueCrearRepository", useClass : ToqueCrearRepository },
		{ provide : "IToquesMarcarVistosRepository", useClass : ToquesMarcarVistosRepository },
		{ provide : "IAmistadCrearRepository", useClass : AmistadCrearRepository },
		{ provide : "IAmistadAceptarRepository", useClass : AmistadAceptarRepository },
		{ provide : "IAmistadEliminarRepository", useClass : AmistadEliminarRepository },
		// casos de uso
		{ provide : "IObtenerCodigoUseCase", useClass : ObtenerCodigoUseCase },
		{ provide : "IListarAmigosUseCase", useClass : ListarAmigosUseCase },
		{ provide : "IEnviarSolicitudUseCase", useClass : EnviarSolicitudUseCase },
		{ provide : "IResponderSolicitudUseCase", useClass : ResponderSolicitudUseCase },
		{ provide : "IEliminarAmigoUseCase", useClass : EliminarAmigoUseCase },
		{ provide : "IObtenerAmigoUseCase", useClass : ObtenerAmigoUseCase },
		{ provide : "IEnviarToqueUseCase", useClass : EnviarToqueUseCase },
		{ provide : "IListarToquesUseCase", useClass : ListarToquesUseCase }
	],
	imports : [ SharedModule, PerfilModule ]
})
export class AmigosModule{}
