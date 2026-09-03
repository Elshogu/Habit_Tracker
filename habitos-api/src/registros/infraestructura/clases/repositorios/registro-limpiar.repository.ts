import { RegistroDocumento } from "@/shared/infraestructura/clases/dtos/documentos/registro.documento"
import { MongoRepositorio } from "@/shared/infraestructura/clases/mongo/mongo-repositorio"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { Collection, ObjectId } from "mongodb"

export interface RegistroLimpiarInput{
	readonly usuarioId : string
	readonly habitoId : string
	readonly fecha : string
}

/** Volver a tocar la opción ya marcada deja el cuadrito vacío otra vez. */
export class RegistroLimpiarRepository extends MongoRepositorio<
	RegistroLimpiarInput,
	void,
	RegistroDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.REGISTROS
	}

	protected async Operacion(
		coleccion : Collection<RegistroDocumento>,
		input : RegistroLimpiarInput
	) : Promise<void>{
		await coleccion.deleteOne({
			usuarioId : new ObjectId(input.usuarioId),
			habitoId : new ObjectId(input.habitoId),
			fecha : input.fecha
		})
	}
}
