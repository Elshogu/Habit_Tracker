import { UsuarioAutenticadoDTO } from "@/src/auth/aplicacion/clases/dtos/usuario-autenticado.dto"
import { UsuarioLoggedDTO } from "@/src/auth/aplicacion/clases/dtos/usuario-logged.dto"

/**
 * Contrato de autenticación. Detrás vive AuthGoogleService (producción) o
 * AuthDemoService (desarrollo sin credenciales de Google Cloud); ni el caso de
 * uso, ni el guard, ni el controlador se enteran de cuál está montado.
*/
export interface IAuthService{
	Login(idToken : string, dispositivo : string) : Promise<UsuarioLoggedDTO>
	Refrescar(refreshToken : string, dispositivo : string) : Promise<UsuarioLoggedDTO>
	CerrarSesion(refreshToken : string) : Promise<void>
	ValidarUsuario(accessToken : string) : Promise<UsuarioAutenticadoDTO>
}
