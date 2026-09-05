import { IdentidadDTO } from "@/src/auth/infraestructura/clases/dtos/servicios/identidad.dto"

// Traduce un id_token externo a identidad verificada. La versión demo jamás
// debe montarse con APP_ENV=prod.
export interface IIdentidadService{
	Verificar(idToken : string) : Promise<IdentidadDTO>
}
