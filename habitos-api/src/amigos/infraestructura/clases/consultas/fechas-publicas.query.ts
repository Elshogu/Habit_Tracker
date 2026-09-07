import { HabitoDocumento } from "@/shared/infraestructura/clases/dtos/documentos/habito.documento"
import { MongoConsulta } from "@/shared/infraestructura/clases/mongo/mongo-consulta"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { Frecuencia } from "@/src/habitos/dominio/clases/frecuencia-habito"
import { EstadoHabito } from "@/src/habitos/dominio/enums/habito.enums"
import { Collection, ObjectId } from "mongodb"

export interface FechasPublicasInput{
	readonly usuarioIds : readonly string[]
	readonly desde : string
}

export interface FechasPublicasFila{
	readonly usuarioId : string
	readonly habitoId : string
	readonly nombre : string
	readonly icono : string
	readonly color : string
	readonly frecuencia ?: Frecuencia
	readonly fechas : readonly string[]
}

// Fechas cumplidas de los hábitos que un amigo sí puede ver. El filtro
// privado != true es la única barrera entre la meta anónima y el resto del
// mundo, así que vive en la consulta y no en quien la llama.
export class FechasPublicasQuery extends MongoConsulta<
	FechasPublicasInput,
	FechasPublicasFila[],
	HabitoDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.HABITOS
	}

	protected async Consultar(
		coleccion : Collection<HabitoDocumento>,
		input : FechasPublicasInput
	) : Promise<FechasPublicasFila[]>{
		const ids = input.usuarioIds.filter(id => ObjectId.isValid(id)).map(id => new ObjectId(id))

		if(ids.length === 0){ return [] }

		const filas = await coleccion
			.aggregate<{
				usuarioId : ObjectId
				habitoId : ObjectId
				nombre : string
				icono : string
				color : string
				frecuencia ?: Frecuencia
				fechas : string[]
			}>([
				{
					$match : {
						usuarioId : { $in : ids },
						estado : EstadoHabito.ACTIVO,
						privado : { $ne : true }
					}
				},
				{
					$lookup : {
						from : COLECCIONES.REGISTROS,
						let : { habito : "$_id" },
						pipeline : [
							{
								$match : {
									$expr : { $eq : [ "$habitoId", "$$habito" ] },
									cumplido : true,
									fecha : { $gte : input.desde }
								}
							},
							{ $project : { fecha : 1, _id : 0 } }
						],
						as : "registros"
					}
				},
				{
					$project : {
						_id : 0,
						usuarioId : 1,
						habitoId : "$_id",
						nombre : 1,
						icono : 1,
						color : 1,
						frecuencia : 1,
						fechas : "$registros.fecha"
					}
				}
			])
			.toArray()

		return filas.map(fila => ({
			usuarioId : fila.usuarioId.toHexString(),
			habitoId : fila.habitoId.toHexString(),
			nombre : fila.nombre,
			icono : fila.icono,
			color : fila.color,
			frecuencia : fila.frecuencia,
			fechas : fila.fechas
		}))
	}
}
