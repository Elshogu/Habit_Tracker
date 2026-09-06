import { CustomDomainEx } from "@/shared/dominio/clases/excepciones/custom.domain.ex"
import {
	HOSTS_FOTO_PERMITIDOS,
	LONGITUD_MAXIMA_FOTO,
	LONGITUD_MAXIMA_NOMBRE_PERFIL
} from "@/src/perfil/dominio/constantes/perfil.consts"

const PREFIJOS_DATA_VALIDOS = [ "data:image/png;base64,", "data:image/jpeg;base64," ]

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

	// Data URI de imagen, o https contra un host de Google. Una cadena libre
	// permitiría meter javascript:, un http:// que la app cargaría, o un
	// servidor propio que registre a quien vea la foto.
	static validarFoto(fotoUrl : string) : void{
		if(fotoUrl.length === 0){ return }

		if(fotoUrl.length > LONGITUD_MAXIMA_FOTO){
			throw new CustomDomainEx("La foto pesa demasiado, elige una más pequeña")
		}

		if(PREFIJOS_DATA_VALIDOS.some(prefijo => fotoUrl.startsWith(prefijo))){ return }

		if(!PerfilReglas.esFotoDeGoogle(fotoUrl)){
			throw new CustomDomainEx(
				"La foto tiene que ser una imagen PNG/JPEG o tu avatar de Google"
			)
		}
	}

	private static esFotoDeGoogle(fotoUrl : string) : boolean{
		if(!fotoUrl.startsWith("https://")){ return false }

		try{
			// Se compara el host ya parseado, no el prefijo del texto: si no,
			// https://lh3.googleusercontent.com.atacante.com pasaria el filtro.
			return HOSTS_FOTO_PERMITIDOS.includes(
				new URL(fotoUrl).hostname as typeof HOSTS_FOTO_PERMITIDOS[number]
			)
		}catch{
			return false
		}
	}
}
