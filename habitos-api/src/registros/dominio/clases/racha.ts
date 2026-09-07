import { FechaHabito } from "@/shared/dominio/clases/fecha-habito"
import { DiaGracia } from "@/src/registros/dominio/clases/dia-gracia"
import { EMBLEMAS_POR_RACHA } from "@/src/registros/dominio/constantes/emblema.consts"

// Puro, sin base de datos enfrente: recibe fechas y devuelve números. Se prueba
// sin levantar Mongo.
export class Racha{
	// Si `hasta` no está cumplido se intenta desde el día anterior: quien aún no
	// marca hoy no debería ver su racha en cero a media mañana.
	//
	// Con `gracia` un fallo suelto no corta el tramo, pero tampoco suma: el
	// número que sale sigue siendo días verdes.
	static actual(cumplidas : ReadonlySet<string>, hasta : string, gracia ?: DiaGracia) : number{
		let cursor = cumplidas.has(hasta) ? hasta : FechaHabito.diaAnterior(hasta)
		let total = 0

		for(;;){
			if(cumplidas.has(cursor)){
				total += 1
				cursor = FechaHabito.diaAnterior(cursor)

				continue
			}

			const anterior = FechaHabito.diaAnterior(cursor)

			// El comodín sólo hace de puente entre dos días verdes. Sin un día
			// cumplido por detrás no hay racha que salvar, y sin esta condición
			// el recorrido se iría hacia atrás perdonando un día por mes para
			// siempre: el bucle no terminaría nunca.
			if(cumplidas.has(anterior) && gracia?.gastar(cursor)){
				cursor = anterior

				continue
			}

			break
		}

		return total
	}

	// La racha más larga que haya existido dentro de las fechas recibidas.
	//
	// Con comodín cada tramo candidato estrena presupuesto propio: lo que gastó
	// un tramo no puede descontársele a otro que ni lo tocó. Por eso ahí se
	// recorre hacia atrás desde cada día cumplido en vez de barrer una vez.
	static mejor(cumplidas : ReadonlySet<string>, conGracia = false) : number{
		let mejor = 0

		if(conGracia){
			cumplidas.forEach(fecha => {
				mejor = Math.max(mejor, Racha.actual(cumplidas, fecha, new DiaGracia()))
			})

			return mejor
		}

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
