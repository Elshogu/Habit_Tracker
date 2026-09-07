import { FechaHabito } from "@/shared/dominio/clases/fecha-habito"
import {
	Frecuencia,
	FrecuenciaHabito
} from "@/src/habitos/dominio/clases/frecuencia-habito"
import { ModoFrecuencia } from "@/src/habitos/dominio/enums/frecuencia.enums"

// Cuántos días "tocaban" en un tramo. Es el denominador del porcentaje, y por
// eso importa que respete la frecuencia: contra el calendario entero, un hábito
// de tres días por semana no pasaría nunca del 43 % aunque no fallara ni uno.
export class Cumplimiento{
	static diasQueTocaban(
		frecuencia : Frecuencia,
		desde : string,
		hasta : string
	) : number{
		if(desde > hasta){ return 0 }

		if(frecuencia.modo === ModoFrecuencia.VECES_SEMANA){
			// Semanas completas o a medias, cada una pide su número. La semana en
			// curso cuenta igual: si no, el porcentaje daría saltos cada lunes.
			return Cumplimiento.semanasEntre(desde, hasta) * frecuencia.vecesPorSemana
		}

		let cursor = desde
		let total = 0

		// Tope de dos años: el tramo lo fija quien llama, pero un dato corrupto
		// no puede colgar el proceso.
		for(let dia = 0; dia < 800 && cursor <= hasta; dia += 1){
			if(FrecuenciaHabito.toca(frecuencia, cursor)){ total += 1 }

			cursor = Cumplimiento.diaSiguiente(cursor)
		}

		return total
	}

	/** Porcentaje entero de 0 a 100. Sin días que tocaran, 0 y no una división por cero. */
	static porcentaje(cumplidos : number, queTocaban : number) : number{
		if(queTocaban <= 0){ return 0 }

		return Math.min(100, Math.round((cumplidos / queTocaban) * 100))
	}

	private static semanasEntre(desde : string, hasta : string) : number{
		let lunes = FrecuenciaHabito.lunesDe(desde)
		const ultimo = FrecuenciaHabito.lunesDe(hasta)
		let total = 0

		for(let semana = 0; semana < 120 && lunes <= ultimo; semana += 1){
			total += 1
			lunes = FrecuenciaHabito.semanaSiguiente(lunes)
		}

		return total
	}

	private static diaSiguiente(fecha : string) : string{
		const [anio, mes, dia] = fecha.split("-").map(Number)

		return FechaHabito.aDiaUTC(
			new Date(Date.UTC(anio ?? 0, (mes ?? 1) - 1, (dia ?? 1) + 1))
		)
	}
}
