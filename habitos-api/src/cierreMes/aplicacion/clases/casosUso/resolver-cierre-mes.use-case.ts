import { CustomAppEx } from "@/shared/aplicacion/clases/excepciones/custom.app.ex"
import { IQuery } from "@/shared/aplicacion/interfaces/query.interface"
import { CustomDomainEx } from "@/shared/dominio/clases/excepciones/custom.domain.ex"
import { FechaHabito } from "@/shared/dominio/clases/fecha-habito"
import { HabitoDocumento } from "@/shared/infraestructura/clases/dtos/documentos/habito.documento"
import { UsuarioDocumento } from "@/shared/infraestructura/clases/dtos/documentos/usuario.documento"
import { IMongoRepositorio } from "@/shared/infraestructura/interfaces/mongo/mongo-repositorio.interface"
import { ResolverCierreMesUseCaseInputDTO } from "@/src/cierreMes/aplicacion/clases/dtos/casosUso/resolverCierreMes/resolver-cierre-mes.use-case.input.dto"
import { ResolverCierreMesUseCaseOutputDTO } from "@/src/cierreMes/aplicacion/clases/dtos/casosUso/resolverCierreMes/resolver-cierre-mes.use-case.output.dto"
import { CierreMesAppEx } from "@/src/cierreMes/aplicacion/clases/excepciones/cierre-mes.app.ex"
import { IResolverCierreMesUseCase } from "@/src/cierreMes/aplicacion/interfaces/casosUso/resolver-cierre-mes.use-case.interface"
import { AccionHabitoVencido } from "@/src/cierreMes/dominio/enums/cierre-mes.enums"
import { HabitoDTO } from "@/src/habitos/aplicacion/clases/dtos/habito.dto"
import { FrecuenciaHabito } from "@/src/habitos/dominio/clases/frecuencia-habito"
import { HabitoReglas } from "@/src/habitos/dominio/clases/habito-reglas"
import { TipoHabito } from "@/src/habitos/dominio/enums/habito.enums"
import { HabitosObligatoriosMesInput } from "@/src/habitos/infraestructura/clases/consultas/habitos-obligatorios-mes.query"
import { HabitoArchivarInput } from "@/src/habitos/infraestructura/clases/repositorios/habito-archivar.repository"
import { HabitoVolverOpcionalInput } from "@/src/habitos/infraestructura/clases/repositorios/habito-volver-opcional.repository"
import { HabitosInsertarInput } from "@/src/habitos/infraestructura/clases/repositorios/habitos-insertar.repository"
import { UsuarioActualizarMesObligatoriosInput } from "@/src/perfil/infraestructura/clases/repositorios/usuario-actualizar-mes-obligatorios.repository"
import { Inject } from "@nestjs/common"

// El orden importa: primero se resuelven los vencidos y después se cuenta el
// cupo, porque archivar libera lugar.
export class ResolverCierreMesUseCase implements IResolverCierreMesUseCase{
	constructor(
		@Inject("IPerfilQuery")
			private perfilQuery : IQuery<string, UsuarioDocumento | null>,
		@Inject("IHabitosObligatoriosMesQuery")
			private habitosObligatoriosMesQuery : IQuery<HabitosObligatoriosMesInput, HabitoDocumento[]>,
		@Inject("IHabitosActivosQuery")
			private habitosActivosQuery : IQuery<string, HabitoDocumento[]>,
		@Inject("IHabitoVolverOpcionalRepository")
			private habitoVolverOpcionalRepository : IMongoRepositorio<HabitoVolverOpcionalInput, HabitoDocumento | null>,
		@Inject("IHabitoArchivarRepository")
			private habitoArchivarRepository : IMongoRepositorio<HabitoArchivarInput, HabitoDocumento | null>,
		@Inject("IHabitosInsertarRepository")
			private habitosInsertarRepository : IMongoRepositorio<HabitosInsertarInput, HabitoDocumento[]>,
		@Inject("IUsuarioActualizarMesObligatoriosRepository")
			private usuarioActualizarMesObligatoriosRepository : IMongoRepositorio<UsuarioActualizarMesObligatoriosInput, boolean>
	){}

	async execute(
		input : ResolverCierreMesUseCaseInputDTO
	) : Promise<ResolverCierreMesUseCaseOutputDTO>{
		try{
			const usuario = await this.perfilQuery.obtener(input.usuarioId)

			if(!usuario){ throw new CierreMesAppEx("El usuario no existe") }

			if(!usuario.onboardingCompletado){
				throw new CierreMesAppEx("Primero hay que completar la configuración inicial")
			}

			const mesActual = FechaHabito.mesActualUTC()
			const mesVencido = usuario.mesObligatoriosVigente

			if(mesVencido === mesActual){
				throw new CierreMesAppEx("Todavía no hay ningún mes por cerrar")
			}

			HabitoReglas.validarCantidadObligatorios(input.nuevosObligatorios.length)

			input.nuevosObligatorios.forEach(habito => {
				HabitoReglas.validarNombre(habito.nombre)
				HabitoReglas.validarIcono(habito.icono)
				HabitoReglas.validarColor(habito.color)
				HabitoReglas.validarRecordatorio(habito.recordatorio ?? null)
				FrecuenciaHabito.validar(FrecuenciaHabito.desdeDocumento(habito.frecuencia))
			})

			const vencidos = await this.habitosObligatoriosMesQuery.obtener({
				usuarioId : input.usuarioId,
				mes : mesVencido
			})

			this.validarDecisionesCompletas(vencidos, input)

			for(const decision of input.decisiones){
				if(decision.accion === AccionHabitoVencido.ARCHIVAR){
					await this.habitoArchivarRepository.Execute({
						habitoId : decision.habitoId,
						usuarioId : input.usuarioId
					})

					continue
				}

				await this.habitoVolverOpcionalRepository.Execute({
					habitoId : decision.habitoId,
					usuarioId : input.usuarioId
				})
			}

			const activos = await this.habitosActivosQuery.obtener(input.usuarioId)

			HabitoReglas.validarCupo(activos.length, input.nuevosObligatorios.length)

			const ordenInicial = activos.reduce(
				(maximo, habito) => Math.max(maximo, habito.orden),
				-1
			) + 1

			const insertados = await this.habitosInsertarRepository.Execute({
				usuarioId : input.usuarioId,
				habitos : input.nuevosObligatorios.map(habito => ({
					nombre : habito.nombre,
					icono : habito.icono,
					color : habito.color,
					// Se conservaban solo nombre, icono y color: los obligatorios
					// del mes nuevo nacian diarios y sin recordatorio aunque el
					// usuario hubiera elegido otra cosa en la pantalla.
					privado : habito.privado === true,
					recordatorio : habito.recordatorio ?? null,
					frecuencia : FrecuenciaHabito.limpiar(
						FrecuenciaHabito.desdeDocumento(habito.frecuencia)
					),
					tipo : TipoHabito.OBLIGATORIO,
					mesAsignado : mesActual
				})),
				ordenInicial
			})

			const avanzo = await this.usuarioActualizarMesObligatoriosRepository.Execute({
				usuarioId : input.usuarioId,
				mesAnterior : mesVencido,
				mesNuevo : mesActual
			})

			if(!avanzo){
				throw new CierreMesAppEx("El cierre de mes ya se había resuelto en otro dispositivo")
			}

			return new ResolverCierreMesUseCaseOutputDTO(
				mesActual,
				insertados.map(documento => HabitoDTO.desdeDocumento(documento))
			)
		}catch(error){
			console.error("ResolverCierreMesUseCase: ", error)

			if(error instanceof CustomAppEx){ throw error }
			if(error instanceof CustomDomainEx){ throw new CierreMesAppEx(error.message) }

			throw new CierreMesAppEx()
		}
	}

	// Cada vencido necesita exactamente una decisión, y ninguna sobre hábitos que
	// no vencieron: así no se cuela el archivado de un hábito cualquiera.
	private validarDecisionesCompletas(
		vencidos : HabitoDocumento[],
		input : ResolverCierreMesUseCaseInputDTO
	) : void{
		const esperados = new Set(vencidos.map(habito => habito._id.toHexString()))
		const recibidos = new Set(input.decisiones.map(decision => decision.habitoId))

		if(recibidos.size !== input.decisiones.length){
			throw new CierreMesAppEx("Hay decisiones repetidas para el mismo hábito")
		}

		if(esperados.size !== recibidos.size){
			throw new CierreMesAppEx("Falta decidir qué hacer con alguno de los hábitos del mes")
		}

		esperados.forEach(habitoId => {
			if(!recibidos.has(habitoId)){
				throw new CierreMesAppEx("Falta decidir qué hacer con alguno de los hábitos del mes")
			}
		})
	}
}
