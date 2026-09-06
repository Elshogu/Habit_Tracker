import { CustomDomainEx } from "@/shared/dominio/clases/excepciones/custom.domain.ex"
import {
	COLORES_HABITO,
	ICONOS_HABITO,
	LIMITE_HABITOS_ACTIVOS,
	LONGITUD_MAXIMA_NOMBRE,
	OBLIGATORIOS_POR_MES
} from "@/src/habitos/dominio/constantes/habito.consts"

const FORMATO_RECORDATORIO = /^([01]\d|2[0-3]):[0-5]\d$/

// Sin Nest ni Mongo enfrente: se prueban solas y ningún caso de uso las
// reinventa a su manera.
export class HabitoReglas{
	static validarNombre(nombre : string) : void{
		const limpio = nombre.trim()

		if(limpio.length === 0){
			throw new CustomDomainEx("El hábito necesita un nombre")
		}

		if(limpio.length > LONGITUD_MAXIMA_NOMBRE){
			throw new CustomDomainEx(
				`El nombre del hábito no puede pasar de ${LONGITUD_MAXIMA_NOMBRE} caracteres`
			)
		}
	}

	static validarIcono(icono : string) : void{
		if(!ICONOS_HABITO.includes(icono as never)){
			throw new CustomDomainEx(`El icono "${icono}" no está en el catálogo`)
		}
	}

	static validarColor(color : string) : void{
		if(!COLORES_HABITO.includes(color as never)){
			throw new CustomDomainEx(`El color "${color}" no está en la paleta`)
		}
	}

	// "HH:MM" en 24 horas, o null para no recordar nada. Se valida aquí y no
	// con un regex suelto en el DTO porque la app y el cierre de mes crean
	// hábitos por caminos distintos.
	static validarRecordatorio(recordatorio : string | null) : void{
		if(recordatorio === null){ return }

		if(!FORMATO_RECORDATORIO.test(recordatorio)){
			throw new CustomDomainEx(
				`La hora "${recordatorio}" no tiene el formato HH:MM`
			)
		}
	}

	static validarCupo(activosActuales : number, aAgregar : number = 1) : void{
		if(activosActuales + aAgregar > LIMITE_HABITOS_ACTIVOS){
			throw new CustomDomainEx(
				`Ya tienes ${activosActuales} hábitos activos y el máximo es ` +
				`${LIMITE_HABITOS_ACTIVOS}. Archiva alguno para agregar otro.`
			)
		}
	}

	static validarCantidadObligatorios(cantidad : number) : void{
		if(cantidad !== OBLIGATORIOS_POR_MES){
			throw new CustomDomainEx(
				`Hay que elegir exactamente ${OBLIGATORIOS_POR_MES} hábitos obligatorios`
			)
		}
	}
}
