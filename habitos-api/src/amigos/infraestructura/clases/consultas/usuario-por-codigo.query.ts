import { UsuarioDocumento } from "@/shared/infraestructura/clases/dtos/documentos/usuario.documento"
import { MongoConsulta } from "@/shared/infraestructura/clases/mongo/mongo-consulta"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { Collection } from "mongodb"

export class UsuarioPorCodigoQuery extends MongoConsulta<
	string,
	UsuarioDocumento | null,
	UsuarioDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.USUARIOS
	}

	protected async Consultar(
		coleccion : Collection<UsuarioDocumento>,
		codigo : string
	) : Promise<UsuarioDocumento | null>{
		return await coleccion.findOne({ codigoAmigo : codigo })
	}
}
