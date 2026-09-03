export class CatalogoResponseDTO{
	constructor(
		readonly iconos : readonly string[],
		readonly colores : readonly string[],
		readonly limiteActivos : number,
		readonly obligatoriosPorMes : number
	){
		this.iconos = iconos
		this.colores = colores
		this.limiteActivos = limiteActivos
		this.obligatoriosPorMes = obligatoriosPorMes
	}
}
