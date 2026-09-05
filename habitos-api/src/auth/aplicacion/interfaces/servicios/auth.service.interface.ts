import { UsuarioAutenticadoDTO } from "@/src/auth/aplicacion/clases/dtos/usuario-autenticado.dto"
import { UsuarioLoggedDTO } from "@/src/auth/aplicacion/clases/dtos/usuario-logged.dto"

// Detrás vive AuthGoogleService o AuthDemoService. Ni el caso de uso, ni el
// guard, ni el controlador saben cuál.
export interface IAuthService{
	Login(idToken : string, dispositivo : string) : Promise<UsuarioLoggedDTO>
	Refrescar(refreshToken : string, dispositivo : string) : Promise<UsuarioLoggedDTO>
	CerrarSesion(refreshToken : string) : Promise<void>
	ValidarUsuario(accessToken : string) : Promise<UsuarioAutenticadoDTO>
}
