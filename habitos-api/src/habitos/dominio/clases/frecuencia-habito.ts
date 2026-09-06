import { CustomDomainEx } from "@/shared/dominio/clases/excepciones/custom.domain.ex"
import { ModoFrecuencia } from "@/src/habitos/dominio/enums/frecuencia.enums"

export interface Frecuencia{
	readonly modo : ModoFrecuencia
	/** 0 = domingo … 6 = sábado. Sólo tiene sentido en DIAS_SEMANA. */
	readonly diasSemana : readonly number[]
	/** 1 a 7. Sólo tiene sentido en VECES_SEMANA. */
	readonly vecesPorSemana : number
}

export const FRECUENCIA_DIARIA : Frecuencia = {
	modo : ModoFrecuencia.DIARIO,
	diasSemana : [],
	vecesPorSemana : 0
}

// Toda la aritmética de calendario en un sitio. Las semanas empiezan en lunes,
// que es como se leen aquí, aunque getUTCDay use 0 para domingo.
export class FrecuenciaHabito{
	static validar(frecuencia : Frecuencia) : void{
		if(!Object.values(ModoFrecuencia).includes(frecuencia.modo)){
			throw new CustomDomainEx(`La frecuencia "${frecuencia.modo}" no existe`)
		}

		if(frecuencia.modo === ModoFrecuencia.DIAS_SEMANA){
			const dias = frecuencia.diasSemana

			if(dias.length === 0){
				throw new CustomDomainEx("Elige al menos un día de la semana")
			}

			if(new Set(dias).size !== dias.length){
				throw new CustomDomainEx("Hay días de la semana repetidos")
			}

			if(dias.some(dia => !Number.isInteger(dia) || dia < 0 || dia > 6)){
				throw new CustomDomainEx("Los días de la semana van del 0 al 6")
			}
		}

		if(frecuencia.modo === ModoFrecuencia.VECES_SEMANA){
			const veces = frecuencia.vecesPorSemana

			if(!Number.isInteger(veces) || veces < 1 || veces > 7){
				throw new CustomDomainEx("Las veces por semana van de 1 a 7")
			}
		}
	}

	/** Normaliza para que en la base no queden restos del modo anterior. */
	static limpiar(frecuencia : Frecuencia) : Frecuencia{
		if(frecuencia.modo === ModoFrecuencia.DIAS_SEMANA){
			return {
				modo : frecuencia.modo,
				diasSemana : [ ...new Set(frecuencia.diasSemana) ].sort((uno, otro) => uno - otro),
				vecesPorSemana : 0
			}
		}

		if(frecuencia.modo === ModoFrecuencia.VECES_SEMANA){
			return {
				modo : frecuencia.modo,
				diasSemana : [],
				vecesPorSemana : frecuencia.vecesPorSemana
			}
		}

		return FRECUENCIA_DIARIA
	}

	/** Los documentos anteriores a esta función no traen el campo. */
	static desdeDocumento(frecuencia : Frecuencia | undefined | null) : Frecuencia{
		if(!frecuencia){ return FRECUENCIA_DIARIA }

		return FrecuenciaHabito.limpiar(frecuencia)
	}

	static diaDeLaSemana(fecha : string) : number{
		const [anio, mes, dia] = fecha.split("-").map(Number)

		return new Date(Date.UTC(anio ?? 0, (mes ?? 1) - 1, dia ?? 1)).getUTCDay()
	}

	/** ¿Ese día cuenta para este hábito? En VECES_SEMANA cuenta cualquiera. */
	static toca(frecuencia : Frecuencia, fecha : string) : boolean{
		if(frecuencia.modo === ModoFrecuencia.DIAS_SEMANA){
			return frecuencia.diasSemana.includes(FrecuenciaHabito.diaDeLaSemana(fecha))
		}

		return true
	}

	/** Lunes de la semana a la que pertenece la fecha, como "AAAA-MM-DD". */
	static lunesDe(fecha : string) : string{
		const [anio, mes, dia] = fecha.split("-").map(Number)
		const momento = new Date(Date.UTC(anio ?? 0, (mes ?? 1) - 1, dia ?? 1))
		// getUTCDay da 0 para domingo: ese día pertenece a la semana que empezó
		// seis días antes, no a la que empieza al día siguiente.
		const desplazamiento = (momento.getUTCDay() + 6) % 7

		momento.setUTCDate(momento.getUTCDate() - desplazamiento)

		return momento.toISOString().slice(0, 10)
	}

	static semanaAnterior(lunes : string) : string{
		const [anio, mes, dia] = lunes.split("-").map(Number)
		const momento = new Date(Date.UTC(anio ?? 0, (mes ?? 1) - 1, (dia ?? 1) - 7))

		return momento.toISOString().slice(0, 10)
	}

	static semanaSiguiente(lunes : string) : string{
		const [anio, mes, dia] = lunes.split("-").map(Number)
		const momento = new Date(Date.UTC(anio ?? 0, (mes ?? 1) - 1, (dia ?? 1) + 7))

		return momento.toISOString().slice(0, 10)
	}
}
