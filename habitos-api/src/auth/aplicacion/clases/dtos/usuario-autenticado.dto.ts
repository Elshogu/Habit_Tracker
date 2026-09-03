/**
 * Lo único que el guard deja disponible para el resto de la aplicación. El
 * usuarioId sale del token firmado, nunca del cuerpo de la petición: es la
 * pieza que evita que un usuario escriba sobre los hábitos de otro.
*/
export class UsuarioAutenticadoDTO{
	constructor(
		readonly usuarioId : string,
		readonly correo : string
	){
		this.usuarioId = usuarioId
		this.correo = correo
	}
}
