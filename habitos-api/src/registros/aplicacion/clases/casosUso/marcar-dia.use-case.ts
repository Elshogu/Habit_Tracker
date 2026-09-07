import { CustomAppEx } from "@/shared/aplicacion/clases/excepciones/custom.app.ex"
import { IQuery } from "@/shared/aplicacion/interfaces/query.interface"
import { CustomDomainEx } from "@/shared/dominio/clases/excepciones/custom.domain.ex"
import { FechaHabito } from "@/shared/dominio/clases/fecha-habito"
import { HabitoDocumento } from "@/shared/infraestructura/clases/dtos/documentos/habito.documento"
import { RegistroDocumento } from "@/shared/infraestructura/clases/dtos/documentos/registro.documento"
import { IMongoRepositorio } from "@/shared/infraestructura/interfaces/mongo/mongo-repositorio.interface"
import { EstadoHabito } from "@/src/habitos/dominio/enums/habito.enums"
import { HabitoPorIdInput } from "@/src/habitos/infraestructura/clases/consultas/habito-por-id.query"
import { MarcarDiaUseCaseInputDTO } from "@/src/registros/aplicacion/clases/dtos/casosUso/marcarDia/marcar-dia.use-case.input.dto"
import { MarcarDiaUseCaseOutputDTO } from "@/src/registros/aplicacion/clases/dtos/casosUso/marcarDia/marcar-dia.use-case.output.dto"
import { RegistroAppEx } from "@/src/registros/aplicacion/clases/excepciones/registro.app.ex"
import { IMarcarDiaUseCase } from "@/src/registros/aplicacion/interfaces/casosUso/marcar-dia.use-case.interface"
import { FrecuenciaHabito } from "@/src/habitos/dominio/clases/frecuencia-habito"
import { DiaGracia } from "@/src/registros/dominio/clases/dia-gracia"
import { Racha } from "@/src/registros/dominio/clases/racha"
import { RachaFrecuencia } from "@/src/registros/dominio/clases/racha-frecuencia"
import { DIAS_VENTANA_RACHA } from "@/src/registros/dominio/constantes/emblema.consts"
import { FechasCumplidasInput } from "@/src/registros/infraestructura/clases/consultas/fechas-cumplidas.query"
import { EmblemasOtorgarInput } from "@/src/registros/infraestructura/clases/repositorios/emblemas-otorgar.repository"
import { RegistroMarcarInput } from "@/src/registros/infraestructura/clases/repositorios/registro-marcar.repository"
import { Inject } from "@nestjs/common"

// La racha y los emblemas se deciden en el servidor: calcularlos en el teléfono
// dejaría presumir cien días editando la petición.
export class MarcarDiaUseCase implements IMarcarDiaUseCase{
	constructor(
		@Inject("IHabitoPorIdQuery")
			private habitoPorIdQuery : IQuery<HabitoPorIdInput, HabitoDocumento | null>,
		@Inject("IRegistroMarcarRepository")
			private registroMarcarRepository : IMongoRepositorio<RegistroMarcarInput, RegistroDocumento>,
		@Inject("IFechasCumplidasQuery")
			private fechasCumplidasQuery : IQuery<FechasCumplidasInput, string[]>,
		@Inject("IEmblemasOtorgarRepository")
			private emblemasOtorgarRepository : IMongoRepositorio<EmblemasOtorgarInput, string[]>
	){}

	async execute(input : MarcarDiaUseCaseInputDTO) : Promise<MarcarDiaUseCaseOutputDTO>{
		try{
			FechaHabito.validarNoFutura(input.fecha)

			// La consulta filtra por usuarioId: un hábito ajeno simplemente no
			// aparece, así que no hay forma de marcar el de otra persona.
			const habito = await this.habitoPorIdQuery.obtener({
				habitoId : input.habitoId,
				usuarioId : input.usuarioId
			})

			if(!habito){ throw new RegistroAppEx("El hábito no existe") }

			// Archivar saca al hábito de juego. La consulta de arriba no filtra por
			// estado porque archivar-habito también la usa, así que el corte va
			// aquí: sin esto se podían seguir marcando días, y con ellos ganar
			// emblemas, sobre un hábito que la app ya no muestra.
			if(habito.estado !== EstadoHabito.ACTIVO){
				throw new RegistroAppEx("Ese hábito está archivado")
			}

			await this.registroMarcarRepository.Execute({
				usuarioId : input.usuarioId,
				habitoId : input.habitoId,
				fecha : input.fecha,
				cumplido : input.cumplido
			})

			const hoy = FechaHabito.aDiaUTC()

			// La ventana llega hasta hoy, no hasta el día marcado. Terminándola en
			// el día marcado no se veían los días posteriores, así que rellenar
			// hacia atrás dejaba cada marca creyendo que su racha era de 1.
			const cumplidas = new Set(await this.fechasCumplidasQuery.obtener({
				usuarioId : input.usuarioId,
				habitoId : input.habitoId,
				desde : FechaHabito.restarDias(input.fecha, DIAS_VENTANA_RACHA),
				hasta : input.fecha > hoy ? input.fecha : hoy
			}))

			const frecuencia = FrecuenciaHabito.desdeDocumento(habito.frecuencia)

			// Presupuesto propio para el tramo que se está midiendo: lo que
			// gaste aquí no se le descuenta al cálculo de la mejor racha, que
			// estrena el suyo en cada tramo candidato.
			const gracia = new DiaGracia()

			// Hasta el ultimo dia verde, no hasta hoy: contar hasta hoy dejaba
			// el numero en cero mientras se rellenaban dias pasados.
			const hasta = Racha.ultimaCumplida(cumplidas) ?? hoy

			const rachaActual = RachaFrecuencia.actual(cumplidas, hasta, frecuencia, gracia)
			const mejorRacha = RachaFrecuencia.mejor(cumplidas, hoy, frecuencia, true)

			// Los emblemas salen de la mejor racha, no de la que termina en el día
			// marcado: una racha de tres días se gana igual se marque en orden o
			// rellenando huecos después. El índice único descarta los repetidos,
			// así que esto también recupera emblemas que se hubieran perdido.
			const emblemasNuevos = input.cumplido
				? await this.emblemasOtorgarRepository.Execute({
					usuarioId : input.usuarioId,
					habitoId : input.habitoId,
					codigos : Racha.emblemasAlcanzados(mejorRacha)
				})
				: []

			return new MarcarDiaUseCaseOutputDTO(
				input.fecha,
				input.cumplido,
				rachaActual,
				mejorRacha,
				emblemasNuevos,
				gracia.perdonadasDelMes(FechaHabito.mesDe(input.fecha))
			)
		}catch(error){
			console.error("MarcarDiaUseCase: ", error)

			if(error instanceof CustomAppEx){ throw error }
			if(error instanceof CustomDomainEx){ throw new RegistroAppEx(error.message) }

			throw new RegistroAppEx()
		}
	}
}
