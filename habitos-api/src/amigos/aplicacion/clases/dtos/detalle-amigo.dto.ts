export class HabitoAmigoDTO{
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

export class DetalleAmigoDTO{
	constructor(
		readonly amistadId : string,
		readonly usuarioId : string,
		readonly nombre : string,
		readonly fotoUrl : string,
		readonly amigosDesde : string,
		readonly mejorRacha : number,
		readonly diasCumplidos : number,
		readonly habitos : readonly HabitoAmigoDTO[]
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
