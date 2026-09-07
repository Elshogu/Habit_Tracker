export interface PerfilExportado{
	readonly nombre : string
	readonly correo : string
	readonly creadoEn : string
	readonly mesObligatoriosVigente : string
}

export interface HabitoExportado{
	readonly id : string
	readonly nombre : string
	readonly icono : string
	readonly color : string
	readonly tipo : string
	readonly mesAsignado : string | null
	readonly estado : string
	readonly privado : boolean
	readonly recordatorio : string | null
	readonly frecuencia : {
		readonly modo : string
		readonly diasSemana : readonly number[]
		readonly vecesPorSemana : number
	}
	readonly creadoEn : string
	readonly archivadoEn : string | null
}

export interface DiaExportado{
	readonly habitoId : string
	readonly fecha : string
	readonly cumplido : boolean
	readonly marcadoEn : string
}

export interface EmblemaExportado{
	readonly codigo : string
	readonly habitoId : string
	readonly obtenidoEn : string
}

export class ExportarDatosUseCaseOutputDTO{
	constructor(
		readonly generadoEn : string,
		readonly perfil : PerfilExportado,
		readonly habitos : readonly HabitoExportado[],
		readonly dias : readonly DiaExportado[],
		readonly emblemas : readonly EmblemaExportado[]
	){
		this.generadoEn = generadoEn
		this.perfil = perfil
		this.habitos = habitos
		this.dias = dias
		this.emblemas = emblemas
	}
}
