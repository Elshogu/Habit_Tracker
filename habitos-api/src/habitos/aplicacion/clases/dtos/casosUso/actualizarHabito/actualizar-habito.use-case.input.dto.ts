import { Frecuencia } from "@/src/habitos/dominio/clases/frecuencia-habito"

export class ActualizarHabitoUseCaseInputDTO{
	constructor(
		readonly usuarioId : string,
		readonly habitoId : string,
		readonly nombre : string,
		readonly icono : string,
		readonly color : string,
		readonly privado : boolean | undefined,
		// undefined = no tocar. null = borrar el recordatorio.
		readonly recordatorio : string | null | undefined,
		// undefined = no tocar la frecuencia.
		readonly frecuencia : Frecuencia | undefined
	){
		this.usuarioId = usuarioId
		this.habitoId = habitoId
		this.nombre = nombre
		this.icono = icono
		this.color = color
		this.privado = privado
		this.recordatorio = recordatorio
		this.frecuencia = frecuencia
	}
}
