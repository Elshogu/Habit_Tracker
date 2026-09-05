import { UsuarioDocumento } from "@/shared/infraestructura/clases/dtos/documentos/usuario.documento"
import { MongoConsulta } from "@/shared/infraestructura/clases/mongo/mongo-consulta"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { Collection, ObjectId } from "mongodb"

export interface PerfilPublico{
	readonly usuarioId : string
	readonly nombre : string
	readonly fotoUrl : string
}

// Sólo nombre y foto. El correo no sale de aquí: un amigo no tiene por qué
// conocerlo por haber aceptado una solicitud.
export class PerfilesPublicosQuery extends MongoConsulta<
	readonly string[],
	PerfilPublico[],
	UsuarioDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.USUARIOS
	}

	protected async Consultar(
		coleccion : Collection<UsuarioDocumento>,
		usuarioIds : readonly string[]
	) : Promise<PerfilPublico[]>{
		const ids = usuarioIds.filter(id => ObjectId.isValid(id)).map(id => new ObjectId(id))

		if(ids.length === 0){ return [] }

		const documentos = await coleccion
			.find(
				{ _id : { $in : ids } },
				{ projection : { nombre : 1, fotoUrl : 1 } }
			)
			.toArray()

		return documentos.map(documento => ({
			usuarioId : documento._id.toHexString(),
			nombre : documento.nombre,
			fotoUrl : documento.fotoUrl
		}))
	}
}
