import { CustomDomainEx } from "@/shared/dominio/clases/excepciones/custom.domain.ex"

const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/
const FORMATO_MES = /^\d{4}-\d{2}$/

const MILISEGUNDOS_POR_DIA = 86_400_000

/**
 * Las fechas del tracker son días de calendario, no instantes.
 *
 * El teléfono manda "2026-09-02" ya calculado en la zona horaria del usuario:
 * si el servidor derivara el día de un Date en UTC, quien marca a las 23:50 en
 * México vería su palomita caer en el día siguiente.
 *
 * El servidor no puede confiar ciegamente en esa cadena, pero tampoco puede
 * saber la zona del teléfono. La regla es una ventana de un día alrededor de
 * hoy en UTC: cubre las 26 horas de diferencia horaria que existen en el mundo
 * y sigue rechazando el "marco todo diciembre por adelantado".
*/
export class FechaHabito{
	static validarFormato(fecha : string) : void{
		if(!FORMATO_FECHA.test(fecha)){
			throw new CustomDomainEx(`La fecha "${fecha}" no tiene el formato AAAA-MM-DD`)
		}

		const [anio, mes, dia] = fecha.split("-").map(Number)
		const comoDate = new Date(Date.UTC(anio, mes - 1, dia))

		const esReal = comoDate.getUTCFullYear() === anio
			&& comoDate.getUTCMonth() === mes - 1
			&& comoDate.getUTCDate() === dia

		if(!esReal){
			throw new CustomDomainEx(`La fecha "${fecha}" no existe en el calendario`)
		}
	}

	static validarNoFutura(fecha : string, ahora : Date = new Date()) : void{
		FechaHabito.validarFormato(fecha)

		const limite = new Date(ahora.getTime() + MILISEGUNDOS_POR_DIA)

		if(fecha > FechaHabito.aDiaUTC(limite)){
			throw new CustomDomainEx("No se pueden marcar días futuros")
		}
	}

	static mesDe(fecha : string) : string{
		FechaHabito.validarFormato(fecha)

		return fecha.slice(0, 7)
	}

	static validarMes(mes : string) : void{
		if(!FORMATO_MES.test(mes)){
			throw new CustomDomainEx(`El mes "${mes}" no tiene el formato AAAA-MM`)
		}
	}

	static aDiaUTC(momento : Date = new Date()) : string{
		return momento.toISOString().slice(0, 10)
	}

	static mesActualUTC(momento : Date = new Date()) : string{
		return FechaHabito.aDiaUTC(momento).slice(0, 7)
	}

	/** Días de un mes "2026-09". Lo usa la espiral y el cálculo de rachas. */
	static diasDelMes(mes : string) : number{
		FechaHabito.validarMes(mes)

		const [anio, numeroMes] = mes.split("-").map(Number)

		return new Date(Date.UTC(anio, numeroMes, 0)).getUTCDate()
	}

	/** "2026-09-02" menos un día -> "2026-09-01". Para recorrer rachas. */
	static diaAnterior(fecha : string) : string{
		return FechaHabito.restarDias(fecha, 1)
	}

	static restarDias(fecha : string, dias : number) : string{
		FechaHabito.validarFormato(fecha)

		const [anio, mes, dia] = fecha.split("-").map(Number)
		const anterior = new Date(Date.UTC(anio, mes - 1, dia) - dias * MILISEGUNDOS_POR_DIA)

		return FechaHabito.aDiaUTC(anterior)
	}
}
