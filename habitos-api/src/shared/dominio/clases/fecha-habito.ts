import { CustomDomainEx } from "@/shared/dominio/clases/excepciones/custom.domain.ex"

const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/
const FORMATO_MES = /^\d{4}-\d{2}$/

const MILISEGUNDOS_POR_DIA = 86_400_000

// Días de calendario, no instantes. El teléfono manda el día ya calculado en su
// zona horaria; el servidor sólo valida una ventana de un día alrededor de hoy
// en UTC, que cubre las 26 horas de diferencia que existen en el mundo.
export class FechaHabito{
	private static readonly memoDiaAnterior = new Map<string, string>()
	private static readonly TOPE_MEMO = 4096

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

	// Días de un mes "2026-09". Lo usan la espiral y el cálculo de rachas.
	static diasDelMes(mes : string) : number{
		FechaHabito.validarMes(mes)

		const [anio, numeroMes] = mes.split("-").map(Number)

		return new Date(Date.UTC(anio, numeroMes, 0)).getUTCDate()
	}

	// "2026-09-02" menos un día -> "2026-09-01". Para recorrer rachas.
	//
	// Memoizado porque el cálculo de la mejor racha con día de gracia recorre
	// la ventana hacia atrás desde cada día cumplido, y acaba pidiendo el mismo
	// día anterior miles de veces. Sin esto son 50 ms por marcado; con esto,
	// menos de 2. La función es pura, así que guardar el resultado no cambia
	// nada de lo que devuelve.
	static diaAnterior(fecha : string) : string{
		const memorizado = FechaHabito.memoDiaAnterior.get(fecha)

		if(memorizado !== undefined){ return memorizado }

		const anterior = FechaHabito.restarDias(fecha, 1)

		// Tope para que un proceso largo no acumule fechas sin fin. Al llegar se
		// vacía entera: es una caché, no un índice, y rehacerla es barato.
		if(FechaHabito.memoDiaAnterior.size >= FechaHabito.TOPE_MEMO){
			FechaHabito.memoDiaAnterior.clear()
		}

		FechaHabito.memoDiaAnterior.set(fecha, anterior)

		return anterior
	}

	static restarDias(fecha : string, dias : number) : string{
		FechaHabito.validarFormato(fecha)

		const [anio, mes, dia] = fecha.split("-").map(Number)
		const anterior = new Date(Date.UTC(anio, mes - 1, dia) - dias * MILISEGUNDOS_POR_DIA)

		return FechaHabito.aDiaUTC(anterior)
	}
}
