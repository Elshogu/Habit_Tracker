export class IdentidadDTO{
	constructor(
		readonly googleSub : string,
		readonly correo : string,
		readonly nombre : string,
		readonly fotoUrl : string
	){
		this.googleSub = googleSub
		this.correo = correo
		this.nombre = nombre
		this.fotoUrl = fotoUrl
	}
}
