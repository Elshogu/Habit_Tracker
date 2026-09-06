import { HabitoDocumento } from "@/shared/infraestructura/clases/dtos/documentos/habito.documento"
import {
	Frecuencia,
	FrecuenciaHabito
} from "@/src/habitos/dominio/clases/frecuencia-habito"

export class HabitoDTO{
	constructor(
		readonly id : string,
		readonly nombre : string,
		readonly icono : string,
		readonly color : string,
		readonly tipo : string,
		readonly mesAsignado : string | null,
		readonly orden : number,
		readonly privado : boolean,
		readonly recordatorio : string | null,
		readonly frecuencia : Frecuencia
	){
		this.id = id
		this.nombre = nombre
		this.icono = icono
		this.color = color
		this.tipo = tipo
		this.mesAsignado = mesAsignado
		this.orden = orden
		this.privado = privado
		this.recordatorio = recordatorio
		this.frecuencia = frecuencia
	}

	static desdeDocumento(documento : HabitoDocumento) : HabitoDTO{
		return new HabitoDTO(
			documento._id.toHexString(),
			documento.nombre,
			documento.icono,
			documento.color,
			documento.tipo,
			documento.mesAsignado,
			documento.orden,
			documento.privado === true,
			documento.recordatorio ?? null,
			FrecuenciaHabito.desdeDocumento(documento.frecuencia)
		)
	}
}
