export class EmblemaResponseDTO{
	constructor(
		readonly codigo : string,
		readonly habitoId : string,
		readonly obtenidoEn : string
	){
		this.codigo = codigo
		this.habitoId = habitoId
		this.obtenidoEn = obtenidoEn
	}
}

export class PerfilResponseDTO{
	constructor(
		readonly usuarioId : string,
		readonly nombre : string,
		readonly correo : string,
		readonly fotoUrl : string,
		readonly requiereOnboarding : boolean,
		readonly cierreMesPendiente : boolean,
		readonly mesObligatoriosVigente : string,
		readonly emblemas : readonly EmblemaResponseDTO[]
	){
		this.usuarioId = usuarioId
		this.nombre = nombre
		this.correo = correo
		this.fotoUrl = fotoUrl
		this.requiereOnboarding = requiereOnboarding
		this.cierreMesPendiente = cierreMesPendiente
		this.mesObligatoriosVigente = mesObligatoriosVigente
		this.emblemas = emblemas
	}
}
