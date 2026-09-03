import { CustomDomainEx } from "@/shared/dominio/clases/excepciones/custom.domain.ex"
import {
	COLORES_HABITO,
	ICONOS_HABITO,
	LIMITE_HABITOS_ACTIVOS,
	LONGITUD_MAXIMA_NOMBRE,
	OBLIGATORIOS_POR_MES
} from "@/src/habitos/dominio/constantes/habito.consts"

/**
 * Las reglas viven aquí, sin Nest ni Mongo enfrente, para poder probarlas
 * solas y para que ningún caso de uso las reinvente a su manera.
*/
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
