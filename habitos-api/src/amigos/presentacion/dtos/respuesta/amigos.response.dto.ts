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
export class HabitoAmigoResponseDTO{
	constructor(
		readonly habitoId : string,
		readonly nombre : string,
		readonly icono : string,
		readonly color : string,
		readonly rachaActual : number,
		readonly mejorRacha : number,
		readonly diasCumplidos : number
	){
		this.habitoId = habitoId
		this.nombre = nombre
		this.icono = icono
		this.color = color
		this.rachaActual = rachaActual
		this.mejorRacha = mejorRacha
		this.diasCumplidos = diasCumplidos
	}
}

export class DetalleAmigoResponseDTO{
	constructor(
		readonly amistadId : string,
		readonly usuarioId : string,
		readonly nombre : string,
		readonly fotoUrl : string,
		readonly amigosDesde : string,
		readonly mejorRacha : number,
		readonly diasCumplidos : number,
		readonly habitos : readonly HabitoAmigoResponseDTO[]
	){
		this.amistadId = amistadId
		this.usuarioId = usuarioId
		this.nombre = nombre
		this.fotoUrl = fotoUrl
		this.amigosDesde = amigosDesde
		this.mejorRacha = mejorRacha
		this.diasCumplidos = diasCumplidos
		this.habitos = habitos
	}
}

export class ToqueResponseDTO{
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

export class ToquesResponseDTO{
	constructor(
		readonly toques : readonly ToqueResponseDTO[]
	){
		this.toques = toques
	}
}
