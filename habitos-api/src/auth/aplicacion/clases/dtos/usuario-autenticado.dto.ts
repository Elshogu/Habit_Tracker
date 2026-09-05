// El usuarioId sale del token firmado, nunca del cuerpo: es lo que evita que
// un usuario escriba sobre los hábitos de otro.
export class UsuarioAutenticadoDTO{
	constructor(
		readonly usuarioId : string,
		readonly correo : string
	){
		this.usuarioId = usuarioId
		this.correo = correo
	}
}
