import { createParamDecorator, ExecutionContext } from "@nestjs/common"

export interface UsuarioPeticion{
	readonly usuarioId : string
	readonly correo : string
}

/**
 * Lee lo que dejó el AuthGuard. Es la única fuente válida del usuarioId dentro
 * de un controlador: tomarlo del body o de un query param permitiría que un
 * usuario operara sobre los datos de otro.
*/
export const UsuarioAutenticado = createParamDecorator(
	(_data : unknown, context : ExecutionContext) : UsuarioPeticion => {
		const request = context.switchToHttp().getRequest()

		return request.user as UsuarioPeticion
	}
)
