import { FechaHabito } from "@/shared/dominio/clases/fecha-habito"
import { ResolverCierreMesUseCase } from "@/src/cierreMes/aplicacion/clases/casosUso/resolver-cierre-mes.use-case"
import { ResolverCierreMesUseCaseInputDTO } from "@/src/cierreMes/aplicacion/clases/dtos/casosUso/resolverCierreMes/resolver-cierre-mes.use-case.input.dto"
import { CierreMesAppEx } from "@/src/cierreMes/aplicacion/clases/excepciones/cierre-mes.app.ex"
import { AccionHabitoVencido } from "@/src/cierreMes/dominio/enums/cierre-mes.enums"

const USUARIO_ID = "6650000000000000000000a1"
const MES_ACTUAL = FechaHabito.mesActualUTC()
const MES_VENCIDO = FechaHabito.restarDias(`${MES_ACTUAL}-01`, 1).slice(0, 7)

const documentoHabito = (id : string) => ({
	_id : { toHexString : () => id },
	nombre : `Habito ${id}`,
	orden : 0
})

const habitoElegido = (nombre : string) => ({ nombre, icono : "agua", color : "ambar" })

const armarCasoUso = (opciones : {
	mesVigente? : string,
	vencidos? : unknown[],
	activos? : unknown[],
	avanzo? : boolean
} = {}) => {
	const perfilQuery = {
		obtener : jest.fn().mockResolvedValue({
			onboardingCompletado : true,
			mesObligatoriosVigente : opciones.mesVigente ?? MES_VENCIDO
		})
	}
	const habitosObligatoriosMesQuery = {
		obtener : jest.fn().mockResolvedValue(
			opciones.vencidos ?? [ documentoHabito("uno"), documentoHabito("dos") ]
		)
	}
	const habitosActivosQuery = { obtener : jest.fn().mockResolvedValue(opciones.activos ?? []) }
	const habitoVolverOpcionalRepository = { Execute : jest.fn().mockResolvedValue({}) }
	const habitoArchivarRepository = { Execute : jest.fn().mockResolvedValue({}) }
	const habitosInsertarRepository = {
		Execute : jest.fn().mockResolvedValue([
			{ _id : { toHexString : () => "nuevo-1" }, nombre : "Nuevo", icono : "agua", color : "ambar", tipo : "obligatorio", mesAsignado : MES_ACTUAL, orden : 0 }
		])
	}
	const usuarioActualizarMesObligatoriosRepository = {
		Execute : jest.fn().mockResolvedValue(opciones.avanzo ?? true)
	}

	const casoUso = new ResolverCierreMesUseCase(
		perfilQuery as never,
		habitosObligatoriosMesQuery as never,
		habitosActivosQuery as never,
		habitoVolverOpcionalRepository as never,
		habitoArchivarRepository as never,
		habitosInsertarRepository as never,
		usuarioActualizarMesObligatoriosRepository as never
	)

	return {
		casoUso,
		habitoVolverOpcionalRepository,
		habitoArchivarRepository,
		habitosInsertarRepository
	}
}

const entradaValida = () => new ResolverCierreMesUseCaseInputDTO(
	USUARIO_ID,
	[
		{ habitoId : "uno", accion : AccionHabitoVencido.CONSERVAR },
		{ habitoId : "dos", accion : AccionHabitoVencido.ARCHIVAR }
	],
	[ habitoElegido("Correr"), habitoElegido("Meditar") ]
)

describe("ResolverCierreMesUseCase", () => {
	it("aplica conservar y archivar según lo que decidió el usuario", async () => {
		const { casoUso, habitoVolverOpcionalRepository, habitoArchivarRepository } = armarCasoUso()

		const salida = await casoUso.execute(entradaValida())

		expect(habitoVolverOpcionalRepository.Execute)
			.toHaveBeenCalledWith({ habitoId : "uno", usuarioId : USUARIO_ID })
		expect(habitoArchivarRepository.Execute)
			.toHaveBeenCalledWith({ habitoId : "dos", usuarioId : USUARIO_ID })
		expect(salida.mesVigente).toBe(MES_ACTUAL)
	})

	it("no hace nada si el mes vigente ya es el actual", async () => {
		const { casoUso, habitosInsertarRepository } = armarCasoUso({ mesVigente : MES_ACTUAL })

		await expect(casoUso.execute(entradaValida())).rejects.toBeInstanceOf(CierreMesAppEx)
		expect(habitosInsertarRepository.Execute).not.toHaveBeenCalled()
	})

	it("exige una decisión por cada obligatorio vencido", async () => {
		const { casoUso } = armarCasoUso()

		const entradaIncompleta = new ResolverCierreMesUseCaseInputDTO(
			USUARIO_ID,
			[ { habitoId : "uno", accion : AccionHabitoVencido.CONSERVAR } ],
			[ habitoElegido("Correr"), habitoElegido("Meditar") ]
		)

		await expect(casoUso.execute(entradaIncompleta)).rejects.toBeInstanceOf(CierreMesAppEx)
	})

	it("respeta el tope de siete activos al agregar los nuevos obligatorios", async () => {
		const activos = Array.from({ length : 6 }, (_, indice) => documentoHabito(`activo-${indice}`))
		const { casoUso, habitosInsertarRepository } = armarCasoUso({ activos })

		await expect(casoUso.execute(entradaValida())).rejects.toBeInstanceOf(CierreMesAppEx)
		expect(habitosInsertarRepository.Execute).not.toHaveBeenCalled()
	})

	it("avisa cuando otro dispositivo ya cerró el mes", async () => {
		const { casoUso } = armarCasoUso({ avanzo : false })

		await expect(casoUso.execute(entradaValida())).rejects.toBeInstanceOf(CierreMesAppEx)
	})
})
