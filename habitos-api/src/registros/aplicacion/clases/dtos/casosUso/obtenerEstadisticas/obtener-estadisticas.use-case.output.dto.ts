import {
	EstadisticaHabitoDTO,
	EstadisticaMesDTO
} from "@/src/registros/aplicacion/clases/dtos/estadisticas.dto"

export class ObtenerEstadisticasUseCaseOutputDTO{
	constructor(
		readonly desde : string,
		readonly habitos : readonly EstadisticaHabitoDTO[],
		readonly meses : readonly EstadisticaMesDTO[],
		readonly totalCumplidos : number,
		readonly totalFallados : number,
		readonly mejorRachaGlobal : number
	){
		this.desde = desde
		this.habitos = habitos
		this.meses = meses
		this.totalCumplidos = totalCumplidos
		this.totalFallados = totalFallados
		this.mejorRachaGlobal = mejorRachaGlobal
	}
}
