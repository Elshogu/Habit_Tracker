export class CodigoAmigoResponseDTO{
	constructor(readonly codigo : string){
		this.codigo = codigo
	}
}

export class AmigoResponseDTO{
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

export class SolicitudResponseDTO{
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

export class AmigosResponseDTO{
	constructor(
		readonly amigos : readonly AmigoResponseDTO[],
		readonly solicitudes : readonly SolicitudResponseDTO[]
	){
		this.amigos = amigos
		this.solicitudes = solicitudes
	}
}
