import { createParamDecorator, ExecutionContext } from "@nestjs/common"

export interface UsuarioPeticion{
	readonly usuarioId : string
	readonly correo : string
}

// Única fuente válida del usuarioId en un controlador. Tomarlo del body o de un
// query param dejaría operar sobre los datos de otro.
export const UsuarioAutenticado = createParamDecorator(
	(_data : unknown, context : ExecutionContext) : UsuarioPeticion => {
		const request = context.switchToHttp().getRequest()

		return request.user as UsuarioPeticion
	}
)
