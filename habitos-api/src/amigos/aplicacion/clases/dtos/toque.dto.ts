export class ToqueDTO{
	constructor(
		readonly toqueId : string,
		readonly deUsuarioId : string,
		readonly nombre : string,
		readonly fotoUrl : string,
		readonly tipo : string,
		readonly creadoEn : string,
		readonly visto : boolean
	){
		this.toqueId = toqueId
		this.deUsuarioId = deUsuarioId
		this.nombre = nombre
		this.fotoUrl = fotoUrl
		this.tipo = tipo
		this.creadoEn = creadoEn
		this.visto = visto
	}
}
