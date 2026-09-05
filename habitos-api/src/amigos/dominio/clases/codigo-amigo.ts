import {
	ALFABETO_CODIGO,
	LONGITUD_CODIGO,
	PREFIJO_CODIGO
} from "@/src/amigos/dominio/constantes/amigos.consts"
import { randomInt } from "crypto"

// El código es público por diseño: sirve para que te agreguen, no para
// autenticar. Aun así se genera con randomInt y no con Math.random, porque un
// código adivinable permitiría rastrear cuentas ajenas.
export class CodigoAmigo{
	static generar() : string{
		let cuerpo = ""

		for(let i = 0; i < LONGITUD_CODIGO; i += 1){
			cuerpo += ALFABETO_CODIGO[randomInt(ALFABETO_CODIGO.length)]
		}

		return PREFIJO_CODIGO + cuerpo
	}

	// Acepta lo que el usuario pegue: con prefijo o sin él, en minúsculas, con
	// espacios o guiones de sobra.
	static normalizar(valor : string) : string{
		const limpio = valor
			.toUpperCase()
			.replace(/[^A-Z0-9]/g, "")
			.replace(/^CARACOL/, "")

		return PREFIJO_CODIGO + limpio
	}

	static esValido(valor : string) : boolean{
		const cuerpo = CodigoAmigo.normalizar(valor).slice(PREFIJO_CODIGO.length)

		if(cuerpo.length !== LONGITUD_CODIGO){ return false }

		return [ ...cuerpo ].every(letra => ALFABETO_CODIGO.includes(letra))
	}
}
