import { CustomDomainEx } from "@/shared/dominio/clases/excepciones/custom.domain.ex"
import {
	LONGITUD_MAXIMA_FOTO,
	LONGITUD_MAXIMA_NOMBRE_PERFIL
} from "@/src/perfil/dominio/constantes/perfil.consts"

const PREFIJOS_FOTO_VALIDOS = [ "https://", "data:image/png;base64,", "data:image/jpeg;base64," ]

export class PerfilReglas{
	static validarNombre(nombre : string) : void{
		const limpio = nombre.trim()

		if(limpio.length === 0){
			throw new CustomDomainEx("El nombre no puede quedar vacío")
		}

		if(limpio.length > LONGITUD_MAXIMA_NOMBRE_PERFIL){
			throw new CustomDomainEx(
				`El nombre no puede pasar de ${LONGITUD_MAXIMA_NOMBRE_PERFIL} caracteres`
			)
		}
	}

	/**
	 * Sólo https o data URI de imagen. Aceptar cualquier cadena permitiría
	 * meter javascript: o un http:// que la app terminaría cargando.
	*/
	static validarFoto(fotoUrl : string) : void{
		if(fotoUrl.length === 0){ return }

		if(fotoUrl.length > LONGITUD_MAXIMA_FOTO){
			throw new CustomDomainEx("La foto pesa demasiado, elige una más pequeña")
		}

		const esValida = PREFIJOS_FOTO_VALIDOS.some(prefijo => fotoUrl.startsWith(prefijo))

		if(!esValida){
			throw new CustomDomainEx("La foto tiene que ser una URL https o una imagen PNG/JPEG")
		}
	}
}
