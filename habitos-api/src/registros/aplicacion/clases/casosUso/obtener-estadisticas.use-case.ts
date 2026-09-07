import { CustomAppEx } from "@/shared/aplicacion/clases/excepciones/custom.app.ex"
import { IQuery } from "@/shared/aplicacion/interfaces/query.interface"
import { FechaHabito } from "@/shared/dominio/clases/fecha-habito"
import { HabitoDocumento } from "@/shared/infraestructura/clases/dtos/documentos/habito.documento"
import { FrecuenciaHabito } from "@/src/habitos/dominio/clases/frecuencia-habito"
import { ObtenerEstadisticasUseCaseInputDTO } from "@/src/registros/aplicacion/clases/dtos/casosUso/obtenerEstadisticas/obtener-estadisticas.use-case.input.dto"
import { ObtenerEstadisticasUseCaseOutputDTO } from "@/src/registros/aplicacion/clases/dtos/casosUso/obtenerEstadisticas/obtener-estadisticas.use-case.output.dto"
import {
	EstadisticaHabitoDTO,
	EstadisticaMesDTO
} from "@/src/registros/aplicacion/clases/dtos/estadisticas.dto"
import { RegistroAppEx } from "@/src/registros/aplicacion/clases/excepciones/registro.app.ex"
import { IObtenerEstadisticasUseCase } from "@/src/registros/aplicacion/interfaces/casosUso/obtener-estadisticas.use-case.interface"
import { Cumplimiento } from "@/src/registros/dominio/clases/cumplimiento"
import { Racha } from "@/src/registros/dominio/clases/racha"
import { RachaFrecuencia } from "@/src/registros/dominio/clases/racha-frecuencia"
import {
	RegistroResumen,
	RegistrosUsuarioInput
} from "@/src/registros/infraestructura/clases/consultas/registros-usuario.query"
import { Inject } from "@nestjs/common"

const MESES_MAXIMOS = 24

// Sólo se leen los hábitos activos: los archivados ya no cuentan para el
// presente y meterlos hundiría los porcentajes de meses en los que ni existían.
export class ObtenerEstadisticasUseCase implements IObtenerEstadisticasUseCase{
	constructor(
		@Inject("IHabitosActivosQuery")
			private habitosActivosQuery : IQuery<string, HabitoDocumento[]>,
		@Inject("IRegistrosUsuarioQuery")
			private registrosUsuarioQuery : IQuery<RegistrosUsuarioInput, RegistroResumen[]>
	){}

	async execute(
		input : ObtenerEstadisticasUseCaseInputDTO
	) : Promise<ObtenerEstadisticasUseCaseOutputDTO>{
		try{
			const meses = Math.min(Math.max(input.meses, 1), MESES_MAXIMOS)
			const hoy = FechaHabito.aDiaUTC()
			const desde = ObtenerEstadisticasUseCase.primerDiaHaceMeses(hoy, meses - 1)

			const [habitos, registros] = await Promise.all([
				this.habitosActivosQuery.obtener(input.usuarioId),
				this.registrosUsuarioQuery.obtener({ usuarioId : input.usuarioId, desde })
			])

			const porHabito = new Map<string, RegistroResumen[]>()

			for(const registro of registros){
				const lista = porHabito.get(registro.habitoId) ?? []

				lista.push(registro)
				porHabito.set(registro.habitoId, lista)
			}

			const estadisticas = habitos.map(habito => {
				const habitoId = habito._id.toHexString()
				const suyos = porHabito.get(habitoId) ?? []
				const cumplidas = new Set(
					suyos.filter(registro => registro.cumplido).map(registro => registro.fecha)
				)
				const frecuencia = FrecuenciaHabito.desdeDocumento(habito.frecuencia)

				// El tramo arranca cuando nació el hábito, no cuando empieza la
				// ventana: si no, uno creado ayer aparecería con un 3 % por todos
				// los días en que aún no existía.
				const arranque = ObtenerEstadisticasUseCase.arranqueDe(habito, suyos, desde)
				const queTocaban = Cumplimiento.diasQueTocaban(frecuencia, arranque, hoy)

				return new EstadisticaHabitoDTO(
					habitoId,
					habito.nombre,
					habito.icono,
					habito.color,
					habito.privado === true,
					cumplidas.size,
					suyos.filter(registro => !registro.cumplido).length,
					queTocaban,
					Cumplimiento.porcentaje(cumplidas.size, queTocaban),
					RachaFrecuencia.actual(
						cumplidas,
						Racha.ultimaCumplida(cumplidas) ?? hoy,
						frecuencia
					),
					RachaFrecuencia.mejor(cumplidas, hoy, frecuencia)
				)
			})

			return new ObtenerEstadisticasUseCaseOutputDTO(
				desde.slice(0, 7),
				estadisticas,
				this.porMes(habitos, porHabito, desde, hoy, meses),
				estadisticas.reduce((total, cada) => total + cada.cumplidos, 0),
				estadisticas.reduce((total, cada) => total + cada.fallados, 0),
				estadisticas.reduce((mejor, cada) => Math.max(mejor, cada.mejorRacha), 0)
			)
		}catch(error){
			console.error("ObtenerEstadisticasUseCase: ", error)

			if(error instanceof CustomAppEx){ throw error }

			throw new RegistroAppEx("No se pudieron calcular las estadísticas")
		}
	}

	// El tramo no puede arrancar en el nacimiento a secas: se pueden rellenar
	// días anteriores a la creación del hábito, y entonces saldrían más
	// cumplidos que días que tocaban.
	private static arranqueDe(
		habito : HabitoDocumento,
		suyos : RegistroResumen[],
		suelo : string
	) : string{
		const nacimiento = FechaHabito.aDiaUTC(habito.creadoEn)
		const primeraMarca = suyos.reduce<string | undefined>(
			(menor, registro) => (menor === undefined || registro.fecha < menor
				? registro.fecha
				: menor),
			undefined
		)

		const inicio = primeraMarca !== undefined && primeraMarca < nacimiento
			? primeraMarca
			: nacimiento

		return inicio > suelo ? inicio : suelo
	}

	private porMes(
		habitos : HabitoDocumento[],
		porHabito : Map<string, RegistroResumen[]>,
		desde : string,
		hoy : string,
		meses : number
	) : EstadisticaMesDTO[]{
		const salida : EstadisticaMesDTO[] = []

		for(let atras = meses - 1; atras >= 0; atras -= 1){
			const primero = ObtenerEstadisticasUseCase.primerDiaHaceMeses(hoy, atras)
			const mes = primero.slice(0, 7)
			// El mes en curso se corta en hoy: contar los días que faltan como
			// incumplidos daría un porcentaje que sube solo al pasar el tiempo.
			const ultimo = ObtenerEstadisticasUseCase.ultimoDiaDelMes(mes, hoy)

			let cumplidos = 0
			let fallados = 0
			let queTocaban = 0

			for(const habito of habitos){
				const habitoId = habito._id.toHexString()
				const suyos = (porHabito.get(habitoId) ?? []).filter(
					registro => registro.fecha.startsWith(`${mes}-`)
				)

				cumplidos += suyos.filter(registro => registro.cumplido).length
				fallados += suyos.filter(registro => !registro.cumplido).length

				const arranque = ObtenerEstadisticasUseCase.arranqueDe(
					habito,
					porHabito.get(habitoId) ?? [],
					primero
				)

				queTocaban += Cumplimiento.diasQueTocaban(
					FrecuenciaHabito.desdeDocumento(habito.frecuencia),
					arranque,
					ultimo
				)
			}

			salida.push(new EstadisticaMesDTO(
				mes,
				cumplidos,
				fallados,
				queTocaban,
				Cumplimiento.porcentaje(cumplidos, queTocaban)
			))
		}

		return salida
	}

	private static primerDiaHaceMeses(referencia : string, atras : number) : string{
		const [anio, mes] = referencia.split("-").map(Number)

		return FechaHabito.aDiaUTC(new Date(Date.UTC(anio ?? 0, (mes ?? 1) - 1 - atras, 1)))
	}

	private static ultimoDiaDelMes(mes : string, hoy : string) : string{
		const ultimo = `${mes}-${String(FechaHabito.diasDelMes(mes)).padStart(2, "0")}`

		return ultimo > hoy ? hoy : ultimo
	}
}
