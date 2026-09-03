import { IdentidadDTO } from "@/src/auth/infraestructura/clases/dtos/servicios/identidad.dto"

/**
 * Traduce un id_token de proveedor externo a una identidad verificada.
 *
 * IdentidadGoogleService valida la firma contra las llaves públicas de Google.
 * IdentidadDemoService devuelve una identidad fija para desarrollar sin
 * credenciales; jamás debe montarse con APP_ENV=prod.
*/
export interface IIdentidadService{
	Verificar(idToken : string) : Promise<IdentidadDTO>
}
