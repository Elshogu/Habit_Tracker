import { EmblemaDocumento } from "@/shared/infraestructura/clases/dtos/documentos/emblema.documento"
import { MongoRepositorio } from "@/shared/infraestructura/clases/mongo/mongo-repositorio"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { Collection, ObjectId } from "mongodb"

export interface EmblemasOtorgarInput{
	readonly usuarioId : string
	readonly habitoId : string
	readonly codigos : readonly string[]
}

/**
 * Devuelve sólo los emblemas que de verdad se otorgaron ahora, para que la app
 * anime los nuevos y no vuelva a celebrar los de la semana pasada.
 *
 * El índice único (usuarioId, codigo, habitoId) hace el trabajo: los que ya
 * existían chocan y se descartan con ordered:false, sin necesidad de leer
 * primero.
*/
export class EmblemasOtorgarRepository extends MongoRepositorio<
	EmblemasOtorgarInput,
	string[],
	EmblemaDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.EMBLEMAS
	}

	protected async Operacion(
		coleccion : Collection<EmblemaDocumento>,
		input : EmblemasOtorgarInput
	) : Promise<string[]>{
		if(input.codigos.length === 0){ return [] }

		const usuarioId = new ObjectId(input.usuarioId)
		const habitoId = new ObjectId(input.habitoId)

		const yaTiene = await coleccion
			.find({ usuarioId, habitoId, codigo : { $in : [ ...input.codigos ] } })
			.toArray()

		const conocidos = new Set(yaTiene.map(emblema => emblema.codigo))
		const nuevos = input.codigos.filter(codigo => !conocidos.has(codigo))

		if(nuevos.length === 0){ return [] }

		const ahora = new Date()

		try{
			await coleccion.insertMany(
				nuevos.map(codigo => ({
					_id : new ObjectId(),
					usuarioId,
					habitoId,
					codigo,
					obtenidoEn : ahora
				})),
				{ ordered : false }
			)
		}catch(error){
			// Dos marcados simultáneos pueden intentar el mismo emblema; el
			// índice único lo impide y aquí no hay nada que arreglar.
			console.warn("EmblemasOtorgarRepository: colisión de emblemas", error)
		}

		return nuevos
	}
}
