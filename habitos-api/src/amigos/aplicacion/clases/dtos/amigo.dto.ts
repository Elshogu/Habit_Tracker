export class AmigoDTO{
	constructor(
		readonly amistadId : string,
		readonly usuarioId : string,
		readonly nombre : string,
		readonly fotoUrl : string,
		readonly mejorRacha : number,
		readonly habitosVisibles : number,
		readonly amigosDesde : string
	){
		this.amistadId = amistadId
		this.usuarioId = usuarioId
		this.nombre = nombre
		this.fotoUrl = fotoUrl
		this.mejorRacha = mejorRacha
		this.habitosVisibles = habitosVisibles
		this.amigosDesde = amigosDesde
	}
}
