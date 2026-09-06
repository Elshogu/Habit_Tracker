import { FechaHabito } from "@/shared/dominio/clases/fecha-habito"

// Un comodín por hábito y por mes de calendario. Automático: nadie lo pide, se
// gasta solo al toparse con el primer fallo del mes.
//
// No se guarda en la base. El gasto se deduce recorriendo las fechas cumplidas,
// así que no hay campo nuevo que migrar ni que pueda quedar desincronizado con
// los registros. Cada cálculo estrena su propio presupuesto.
//
// El comodín NO suma a la racha: sólo impide que el tramo se rompa. La racha
// sigue siendo "días marcados en verde", y por eso "racha7" quiere decir siete
// días hechos, con comodín o sin él.
export class DiaGracia{
	private readonly mesesGastados = new Set<string>()
	private readonly perdonadas : string[] = []

	// En VECES_SEMANA lo que se perdona es una semana entera; entonces aquí
	// llega el lunes de esa semana, y es su mes el que paga el comodín.
	gastar(fecha : string) : boolean{
		const mes = FechaHabito.mesDe(fecha)

		if(this.mesesGastados.has(mes)){ return false }

		this.mesesGastados.add(mes)
		this.perdonadas.push(fecha)

		return true
	}

	perdonadasDelMes(mes : string) : string[]{
		return this.perdonadas.filter(fecha => fecha.startsWith(`${mes}-`))
	}
}
