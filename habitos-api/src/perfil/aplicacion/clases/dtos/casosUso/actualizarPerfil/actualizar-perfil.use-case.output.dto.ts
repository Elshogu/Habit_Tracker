export class ActualizarPerfilUseCaseOutputDTO{
	constructor(
		readonly nombre : string,
		readonly fotoUrl : string
	){
		this.nombre = nombre
		this.fotoUrl = fotoUrl
	}
}
