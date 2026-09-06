import { FechaHabito } from "@/shared/dominio/clases/fecha-habito"
import { MarcarDiaUseCaseInputDTO } from "@/src/registros/aplicacion/clases/dtos/casosUso/marcarDia/marcar-dia.use-case.input.dto"
import { RegistroAppEx } from "@/src/registros/aplicacion/clases/excepciones/registro.app.ex"
import { MarcarDiaUseCase } from "@/src/registros/aplicacion/clases/casosUso/marcar-dia.use-case"
import { EstadoHabito } from "@/src/habitos/dominio/enums/habito.enums"

const USUARIO_ID = "6650000000000000000000a1"
const HABITO_ID = "6650000000000000000000b2"

const armarCasoUso = (opciones : {
	habito? : unknown,
	cumplidas? : string[]
} = {}) => {
	// "habito" in opciones y no ?? : la prueba del hábito ajeno pasa null a
	// propósito, y ?? lo sustituiría por el hábito por defecto.
	const habito = "habito" in opciones
		? opciones.habito
		: { _id : HABITO_ID, estado : EstadoHabito.ACTIVO }
	const habitoPorIdQuery = { obtener : jest.fn().mockResolvedValue(habito) }
	const registroMarcarRepository = { Execute : jest.fn().mockResolvedValue({}) }
	const fechasCumplidasQuery = { obtener : jest.fn().mockResolvedValue(opciones.cumplidas ?? []) }
	const emblemasOtorgarRepository = { Execute : jest.fn().mockResolvedValue([ "racha3" ]) }

	const casoUso = new MarcarDiaUseCase(
		habitoPorIdQuery as never,
		registroMarcarRepository as never,
		fechasCumplidasQuery as never,
		emblemasOtorgarRepository as never
	)

	return { casoUso, habitoPorIdQuery, registroMarcarRepository, emblemasOtorgarRepository }
}

describe("MarcarDiaUseCase", () => {
	it("rechaza un hábito que no es del usuario", async () => {
		const { casoUso, registroMarcarRepository } = armarCasoUso({ habito : null })

		await expect(
			casoUso.execute(new MarcarDiaUseCaseInputDTO(
				USUARIO_ID,
				HABITO_ID,
				FechaHabito.aDiaUTC(),
				true
			))
		).rejects.toBeInstanceOf(RegistroAppEx)

		expect(registroMarcarRepository.Execute).not.toHaveBeenCalled()
	})

	it("rechaza fechas futuras", async () => {
		const { casoUso, registroMarcarRepository } = armarCasoUso()

		await expect(
			casoUso.execute(new MarcarDiaUseCaseInputDTO(USUARIO_ID, HABITO_ID, "2099-01-01", true))
		).rejects.toBeInstanceOf(RegistroAppEx)

		expect(registroMarcarRepository.Execute).not.toHaveBeenCalled()
	})

	it("devuelve la racha calculada en el servidor y los emblemas nuevos", async () => {
		const hoy = FechaHabito.aDiaUTC()
		const ayer = FechaHabito.diaAnterior(hoy)
		const antier = FechaHabito.diaAnterior(ayer)

		const { casoUso } = armarCasoUso({ cumplidas : [ antier, ayer, hoy ] })

		const salida = await casoUso.execute(
			new MarcarDiaUseCaseInputDTO(USUARIO_ID, HABITO_ID, hoy, true)
		)

		expect(salida.rachaActual).toBe(3)
		expect(salida.emblemasNuevos).toEqual([ "racha3" ])
	})

	it("no otorga emblemas cuando el día se marca en rojo", async () => {
		const hoy = FechaHabito.aDiaUTC()
		const { casoUso, emblemasOtorgarRepository } = armarCasoUso()

		const salida = await casoUso.execute(
			new MarcarDiaUseCaseInputDTO(USUARIO_ID, HABITO_ID, hoy, false)
		)

		expect(emblemasOtorgarRepository.Execute).not.toHaveBeenCalled()
		expect(salida.emblemasNuevos).toEqual([])
	})
})

describe("MarcarDiaUseCase con un hábito archivado", () => {
	it("no deja marcar: archivar saca al hábito de juego", async () => {
		const { casoUso, registroMarcarRepository } = armarCasoUso({
			habito : { _id : HABITO_ID, estado : EstadoHabito.ARCHIVADO }
		})

		await expect(
			casoUso.execute(
				new MarcarDiaUseCaseInputDTO(USUARIO_ID, HABITO_ID, FechaHabito.aDiaUTC(), true)
			)
		).rejects.toBeInstanceOf(RegistroAppEx)

		// Lo que importa: no llegó a escribirse ninguna marca.
		expect(registroMarcarRepository.Execute).not.toHaveBeenCalled()
	})
})
