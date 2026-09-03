import { CustomAppEx } from "@/shared/aplicacion/clases/excepciones/custom.app.ex"
import { IQuery } from "@/shared/aplicacion/interfaces/query.interface"
import { FechaHabito } from "@/shared/dominio/clases/fecha-habito"
import { HabitoDocumento } from "@/shared/infraestructura/clases/dtos/documentos/habito.documento"
import { UsuarioDocumento } from "@/shared/infraestructura/clases/dtos/documentos/usuario.documento"
import {
	EstadoCierreMesUseCaseOutputDTO,
	HabitoVencidoDTO
} from "@/src/cierreMes/aplicacion/clases/dtos/casosUso/estadoCierreMes/estado-cierre-mes.use-case.output.dto"
import { CierreMesAppEx } from "@/src/cierreMes/aplicacion/clases/excepciones/cierre-mes.app.ex"
import { IEstadoCierreMesUseCase } from "@/src/cierreMes/aplicacion/interfaces/casosUso/estado-cierre-mes.use-case.interface"
import { HabitosObligatoriosMesInput } from "@/src/habitos/infraestructura/clases/consultas/habitos-obligatorios-mes.query"
import { FechasCumplidasInput } from "@/src/registros/infraestructura/clases/consultas/fechas-cumplidas.query"
import { Inject } from "@nestjs/common"

/**
 * ¿Toca preguntar por los obligatorios nuevos?
 *
 * Toca cuando el mes guardado en el usuario ya no es el mes de hoy. Se
 * acompaña del resultado del mes que terminó (cuántos días de cada obligatorio
 * salieron en verde) para que el usuario decida con datos y no de memoria.
*/
export class EstadoCierreMesUseCase implements IEstadoCierreMesUseCase{
	constructor(
		@Inject("IPerfilQuery")
			private perfilQuery : IQuery<string, UsuarioDocumento | null>,
		@Inject("IHabitosObligatoriosMesQuery")
			private habitosObligatoriosMesQuery : IQuery<HabitosObligatoriosMesInput, HabitoDocumento[]>,
		@Inject("IFechasCumplidasQuery")
			private fechasCumplidasQuery : IQuery<FechasCumplidasInput, string[]>
	){}

	async execute(usuarioId : string) : Promise<EstadoCierreMesUseCaseOutputDTO>{
		try{
			const usuario = await this.perfilQuery.obtener(usuarioId)

			if(!usuario){ throw new CierreMesAppEx("El usuario no existe") }

			const mesActual = FechaHabito.mesActualUTC()
			const mesVencido = usuario.mesObligatoriosVigente

			const pendiente = usuario.onboardingCompletado && mesVencido !== mesActual

			if(!pendiente){
				return new EstadoCierreMesUseCaseOutputDTO(false, mesVencido, mesActual, [])
			}

			const vencidos = await this.habitosObligatoriosMesQuery.obtener({
				usuarioId,
				mes : mesVencido
			})

			const diasDelMes = FechaHabito.diasDelMes(mesVencido)

			const resumen = await Promise.all(
				vencidos.map(async habito => {
					const cumplidas = await this.fechasCumplidasQuery.obtener({
						usuarioId,
						habitoId : habito._id.toHexString(),
						desde : `${mesVencido}-01`,
						hasta : `${mesVencido}-31`
					})

					return new HabitoVencidoDTO(
						habito._id.toHexString(),
						habito.nombre,
						habito.icono,
						habito.color,
						cumplidas.length,
						diasDelMes
					)
				})
			)

			return new EstadoCierreMesUseCaseOutputDTO(true, mesVencido, mesActual, resumen)
		}catch(error){
			console.error("EstadoCierreMesUseCase: ", error)

			if(error instanceof CustomAppEx){ throw error }

			throw new CierreMesAppEx("No se pudo consultar el cierre de mes")
		}
	}
}
