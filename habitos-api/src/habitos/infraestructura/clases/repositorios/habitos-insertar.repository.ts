import { MongoRepositorio } from "@/shared/infraestructura/clases/mongo/mongo-repositorio"
import { COLECCIONES } from "@/shared/infraestructura/constantes/colecciones.consts"
import { EstadoHabito, TipoHabito } from "@/src/habitos/dominio/enums/habito.enums"
import { HabitoDocumento } from "@/shared/infraestructura/clases/dtos/documentos/habito.documento"
import {
	FRECUENCIA_DIARIA,
	Frecuencia
} from "@/src/habitos/dominio/clases/frecuencia-habito"
import { Collection, ObjectId } from "mongodb"

export interface HabitoNuevo{
	readonly nombre : string
	readonly icono : string
	readonly color : string
	readonly tipo : TipoHabito
	readonly mesAsignado : string | null
	readonly privado ?: boolean
	readonly recordatorio ?: string | null
	readonly frecuencia ?: Frecuencia
}

export interface HabitosInsertarInput{
	readonly usuarioId : string
	readonly habitos : readonly HabitoNuevo[]
	readonly ordenInicial : number
}

// Sirve para uno o para varios: el onboarding inserta siete de un golpe.
export class HabitosInsertarRepository extends MongoRepositorio<
	HabitosInsertarInput,
	HabitoDocumento[],
	HabitoDocumento
>{
	protected NombreColeccion() : string{
		return COLECCIONES.HABITOS
	}

	protected async Operacion(
		coleccion : Collection<HabitoDocumento>,
		input : HabitosInsertarInput
	) : Promise<HabitoDocumento[]>{
		const ahora = new Date()
		const usuarioId = new ObjectId(input.usuarioId)

		const documentos : HabitoDocumento[] = input.habitos.map((habito, indice) => ({
			_id : new ObjectId(),
			usuarioId,
			nombre : habito.nombre.trim(),
			icono : habito.icono,
			color : habito.color,
			tipo : habito.tipo,
			mesAsignado : habito.mesAsignado,
			estado : EstadoHabito.ACTIVO,
			orden : input.ordenInicial + indice,
			creadoEn : ahora,
			archivadoEn : null,
			privado : habito.privado === true,
			recordatorio : habito.recordatorio ?? null,
			frecuencia : habito.frecuencia ?? FRECUENCIA_DIARIA
		}))

		if(documentos.length === 0){ return [] }

		await coleccion.insertMany(documentos)

		return documentos
	}
}
