export class SolicitudDTO{
	constructor(
		readonly solicitudId : string,
		readonly usuarioId : string,
		readonly nombre : string,
		readonly fotoUrl : string,
		readonly recibidaEn : string
	){
		this.solicitudId = solicitudId
		this.usuarioId = usuarioId
		this.nombre = nombre
		this.fotoUrl = fotoUrl
		this.recibidaEn = recibidaEn
	}
}
