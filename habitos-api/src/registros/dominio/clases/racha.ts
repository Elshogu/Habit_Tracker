import { FechaHabito } from "@/shared/dominio/clases/fecha-habito"
import { EMBLEMAS_POR_RACHA } from "@/src/registros/dominio/constantes/emblema.consts"

/**
 * Cálculo de racha, puro y sin base de datos enfrente: recibe las fechas
 * cumplidas y devuelve números. Se prueba sin levantar Mongo.
*/
export class Racha{
	/**
	 * Días consecutivos cumplidos terminando en `hasta`.
	 *
	 * Si `hasta` no está cumplido, se intenta desde el día anterior: alguien
	 * que aún no marca hoy no debería ver su racha en cero a media mañana.
	*/
	static actual(cumplidas : ReadonlySet<string>, hasta : string) : number{
		let cursor = cumplidas.has(hasta) ? hasta : FechaHabito.diaAnterior(hasta)
		let total = 0

		while(cumplidas.has(cursor)){
			total += 1
			cursor = FechaHabito.diaAnterior(cursor)
		}

		return total
	}

	/** La racha más larga que haya existido dentro de las fechas recibidas. */
	static mejor(cumplidas : ReadonlySet<string>) : number{
		let mejor = 0

		cumplidas.forEach(fecha => {
			// Sólo se cuenta desde el inicio de cada tramo: si el día anterior
			// también está cumplido, este no es el arranque de la racha.
			if(cumplidas.has(FechaHabito.diaAnterior(fecha))){ return }

			let largo = 0
			let cursor = fecha

			while(cumplidas.has(cursor)){
				largo += 1
				cursor = Racha.diaSiguiente(cursor)
			}

			mejor = Math.max(mejor, largo)
		})

		return mejor
	}

	static emblemasAlcanzados(racha : number) : string[]{
		return EMBLEMAS_POR_RACHA
			.filter(emblema => racha >= emblema.dias)
			.map(emblema => emblema.codigo)
	}

	private static diaSiguiente(fecha : string) : string{
		const [anio, mes, dia] = fecha.split("-").map(Number)
		const siguiente = new Date(Date.UTC(anio, mes - 1, dia + 1))

		return FechaHabito.aDiaUTC(siguiente)
	}
}
