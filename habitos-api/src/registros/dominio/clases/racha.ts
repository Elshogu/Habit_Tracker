import { FechaHabito } from "@/shared/dominio/clases/fecha-habito"
import { EMBLEMAS_POR_RACHA } from "@/src/registros/dominio/constantes/emblema.consts"

// Puro, sin base de datos enfrente: recibe fechas y devuelve números. Se prueba
// sin levantar Mongo.
//
// `perdonadas` son los días que el usuario decidió salvar con el comodín del
// mes. Antes el comodín se deducía aquí con un presupuesto: se gastaba solo en
// el primer hueco que encontrara, y el usuario ni se enteraba. Ahora la
// decisión se guarda al marcar y aquí sólo se lee, que es lo que permite
// preguntarle si quiere gastarlo.
export class Racha{
	// Si `hasta` no está cumplido se intenta desde el día anterior: quien aún no
	// marca hoy no debería ver su racha en cero a media mañana.
	//
	// Un día perdonado no corta el tramo, pero tampoco suma: el número que sale
	// sigue siendo días en verde.
	static actual(
		cumplidas : ReadonlySet<string>,
		hasta : string,
		perdonadas : ReadonlySet<string> = new Set()
	) : number{
		let cursor = cumplidas.has(hasta) ? hasta : FechaHabito.diaAnterior(hasta)
		let total = 0

		// Un tope duro: sin él, una cadena larga de perdonados podría recorrer el
		// calendario hacia atrás sin fin.
		let vistos = 0

		while(vistos < 400){
			vistos += 1

			if(cumplidas.has(cursor)){
				total += 1
				cursor = FechaHabito.diaAnterior(cursor)

				continue
			}

			if(perdonadas.has(cursor)){
				cursor = FechaHabito.diaAnterior(cursor)

				continue
			}

			break
		}

		return total
	}

	// La racha más larga que haya existido dentro de las fechas recibidas.
	static mejor(
		cumplidas : ReadonlySet<string>,
		perdonadas : ReadonlySet<string> = new Set()
	) : number{
		let mejor = 0

		cumplidas.forEach(fecha => {
			// Sólo se cuenta desde el final de cada tramo: si el día siguiente
			// también cuenta, este no es el cierre de la racha.
			const siguiente = Racha.diaSiguiente(fecha)

			if(cumplidas.has(siguiente) || perdonadas.has(siguiente)){ return }

			mejor = Math.max(mejor, Racha.actual(cumplidas, fecha, perdonadas))
		})

		return mejor
	}

	// El día verde más reciente, o null si no hay ninguno.
	//
	// La racha se cuenta hasta aquí y no hasta hoy: anclada a hoy, rellenar días
	// pasados dejaba el contador en cero hasta que el tramo alcanzaba la fecha
	// actual, y quien acababa de marcar cinco días seguidos veía un cero. Se
	// cuenta desde el primer verde del tramo, que es lo que la gente entiende
	// por racha.
	static ultimaCumplida(cumplidas : ReadonlySet<string>) : string | null{
		let ultima : string | null = null

		cumplidas.forEach(fecha => {
			if(ultima === null || fecha > ultima){ ultima = fecha }
		})

		return ultima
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
