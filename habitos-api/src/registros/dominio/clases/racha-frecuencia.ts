import { FechaHabito } from "@/shared/dominio/clases/fecha-habito"
import {
	Frecuencia,
	FrecuenciaHabito
} from "@/src/habitos/dominio/clases/frecuencia-habito"
import { ModoFrecuencia } from "@/src/habitos/dominio/enums/frecuencia.enums"
import { Racha } from "@/src/registros/dominio/clases/racha"

// La racha se mide siempre en DÍAS MARCADOS EN VERDE dentro de un tramo sin
// fallos, sea cual sea el modo. Así los emblemas siguen queriendo decir lo
// mismo en los tres: "racha7" son siete días cumplidos sin romper el
// compromiso, tanto si el compromiso es diario como si son tres días sueltos a
// la semana.
//
// Lo que cambia entre modos es qué rompe el tramo:
//   DIARIO        un día sin marcar
//   DIAS_SEMANA   un día que tocaba y no se marcó; los que no tocan se saltan
//   VECES_SEMANA  una semana cerrada que no llegó a su número
//
// Y qué perdona el comodín del mes:
//   DIARIO        ese día suelto
//   DIAS_SEMANA   ese día que tocaba
//   VECES_SEMANA  esa semana floja entera, a cuenta del mes de su lunes
export class RachaFrecuencia{
	static actual(
		cumplidas : ReadonlySet<string>,
		hasta : string,
		frecuencia : Frecuencia,
		perdonadas : ReadonlySet<string> = new Set()
	) : number{
		if(frecuencia.modo === ModoFrecuencia.DIARIO){
			return Racha.actual(cumplidas, hasta, perdonadas)
		}

		if(frecuencia.modo === ModoFrecuencia.DIAS_SEMANA){
			return RachaFrecuencia.actualPorDiasSemana(cumplidas, hasta, frecuencia, perdonadas)
		}

		return RachaFrecuencia.actualPorSemanas(cumplidas, hasta, frecuencia, perdonadas)
	}

	static mejor(
		cumplidas : ReadonlySet<string>,
		hasta : string,
		frecuencia : Frecuencia,
		perdonadas : ReadonlySet<string> = new Set()
	) : number{
		if(frecuencia.modo === ModoFrecuencia.DIARIO){
			return Racha.mejor(cumplidas, perdonadas)
		}

		// Se recorre hacia atrás desde cada día cumplido preguntando cuánto
		// llevaba la racha en ese momento. Es más lento que el barrido del modo
		// diario, pero la ventana son 140 días como mucho.
		//
		// Cada arranque estrena su propio comodín: el que gastó un tramo no
		// puede descontársele a otro distinto.
		let mejor = 0

		cumplidas.forEach(fecha => {
			if(fecha > hasta){ return }

			mejor = Math.max(
				mejor,
				RachaFrecuencia.actual(
					cumplidas,
					fecha,
					frecuencia,
					perdonadas
				)
			)
		})

		return mejor
	}

	private static actualPorDiasSemana(
		cumplidas : ReadonlySet<string>,
		hasta : string,
		frecuencia : Frecuencia,
		perdonadas : ReadonlySet<string> = new Set()
	) : number{
		let cursor = hasta
		let total = 0

		// Igual que en el modo diario: si el último día que tocaba es hoy y aún
		// no está marcado, no se cuenta como fallo. Aún queda día por delante.
		if(FrecuenciaHabito.toca(frecuencia, cursor) && !cumplidas.has(cursor)){
			cursor = FechaHabito.diaAnterior(cursor)
		}

		// Un tope duro: sin él, un hábito de un solo día a la semana recorrería
		// el calendario hacia atrás para siempre.
		let vistos = 0

		while(vistos < 400){
			vistos += 1

			if(!FrecuenciaHabito.toca(frecuencia, cursor)){
				cursor = FechaHabito.diaAnterior(cursor)

				continue
			}

			if(!cumplidas.has(cursor)){
				// Perdonado con el comodín: el día que tocaba y no se hizo no
				// corta el tramo, pero tampoco suma. Ya no hacen falta guardas
				// sobre qué hay detrás: el usuario decidió gastarlo aquí.
				if(perdonadas.has(cursor)){
					cursor = FechaHabito.diaAnterior(cursor)

					continue
				}

				break
			}

			total += 1
			cursor = FechaHabito.diaAnterior(cursor)
		}

		return total
	}

	private static actualPorSemanas(
		cumplidas : ReadonlySet<string>,
		hasta : string,
		frecuencia : Frecuencia,
		perdonadas : ReadonlySet<string> = new Set()
	) : number{
		const objetivo = frecuencia.vecesPorSemana
		let lunes = FrecuenciaHabito.lunesDe(hasta)
		let total = 0

		// La semana en curso no puede fallar todavía: si aún no llega al número
		// se salta, igual que hoy no cuenta como fallo hasta que termina.
		const enCurso = RachaFrecuencia.cumplidosEnSemana(cumplidas, lunes, hasta)

		if(enCurso >= objetivo){
			total += enCurso
		}

		lunes = FrecuenciaHabito.semanaAnterior(lunes)

		// 60 semanas cubren el emblema más alto con holgura.
		for(let semana = 0; semana < 60; semana += 1){
			const cumplidos = RachaFrecuencia.cumplidosEnSemana(cumplidas, lunes)

			if(cumplidos < objetivo){
				// La semana se perdonó con el comodín: los días que sí se
				// hicieron cuentan y el tramo sigue.
				if(perdonadas.has(lunes)){
					total += cumplidos
					lunes = FrecuenciaHabito.semanaAnterior(lunes)

					continue
				}

				break
			}

			total += cumplidos
			lunes = FrecuenciaHabito.semanaAnterior(lunes)
		}

		return total
	}

	/** Días marcados dentro de la semana que arranca en `lunes`. */
	private static cumplidosEnSemana(
		cumplidas : ReadonlySet<string>,
		lunes : string,
		tope ?: string
	) : number{
		let cursor = lunes
		let total = 0

		for(let dia = 0; dia < 7; dia += 1){
			if(tope !== undefined && cursor > tope){ break }

			if(cumplidas.has(cursor)){ total += 1 }

			cursor = RachaFrecuencia.diaSiguiente(cursor)
		}

		return total
	}

	private static diaSiguiente(fecha : string) : string{
		const [anio, mes, dia] = fecha.split("-").map(Number)

		return new Date(Date.UTC(anio ?? 0, (mes ?? 1) - 1, (dia ?? 1) + 1))
			.toISOString()
			.slice(0, 10)
	}
}
