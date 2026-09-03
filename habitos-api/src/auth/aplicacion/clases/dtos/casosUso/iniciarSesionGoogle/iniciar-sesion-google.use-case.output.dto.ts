import { UsuarioLoggedDTO } from "@/src/auth/aplicacion/clases/dtos/usuario-logged.dto"

export class IniciarSesionGoogleUseCaseOutputDTO{
	constructor(
		readonly usuarioLogged : UsuarioLoggedDTO
	){
		this.usuarioLogged = usuarioLogged
	}
}
