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

	return {
		casoUso,
		habitoPorIdQuery,
		registroMarcarRepository,
		fechasCumplidasQuery,
		emblemasOtorgarRepository
	}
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

describe("MarcarDiaUseCase rellenando huecos", () => {
	const hoy = FechaHabito.aDiaUTC()
	const ayer = FechaHabito.diaAnterior(hoy)
	const antier = FechaHabito.diaAnterior(ayer)
	const traspasado = FechaHabito.diaAnterior(antier)

	// El caso que fallaba: marcar hacia atras dejaba cada marca creyendo que su
	// racha era de 1, porque la ventana terminaba en el dia marcado y los dias
	// posteriores no existian todavia para el calculo.
	it("otorga el emblema al cerrar el hueco de una racha ya existente", async () => {
		const { casoUso, emblemasOtorgarRepository } = armarCasoUso({
			cumplidas : [ traspasado, antier, ayer ]
		})

		const salida = await casoUso.execute(
			new MarcarDiaUseCaseInputDTO(USUARIO_ID, HABITO_ID, traspasado, true)
		)

		// Tres dias seguidos existen, aunque el ultimo marcado sea el mas viejo.
		expect(salida.mejorRacha).toBe(3)
		expect(emblemasOtorgarRepository.Execute).toHaveBeenCalledWith(
			expect.objectContaining({ codigos : [ "racha3" ] })
		)
	})

	// La racha se cuenta hasta el ultimo dia verde, no hasta hoy. Anclada a hoy,
	// rellenar dias pasados dejaba el contador en cero hasta que el tramo
	// alcanzaba la fecha actual: se marcaban cinco dias seguidos y se seguia
	// viendo un cero.
	it("cuenta desde el primer verde aunque el tramo no llegue a hoy", async () => {
		const { casoUso } = armarCasoUso({ cumplidas : [ traspasado, antier ] })

		const salida = await casoUso.execute(
			new MarcarDiaUseCaseInputDTO(USUARIO_ID, HABITO_ID, traspasado, true)
		)

		expect(salida.rachaActual).toBe(2)
		expect(salida.mejorRacha).toBe(2)
	})

	// Y crece de uno en uno segun se rellena, que es lo que se espera al mirar
	// el numero mientras se marca.
	it("crece con cada dia que se anade al tramo", async () => {
		const cuatroAtras = FechaHabito.diaAnterior(traspasado)

		const dos = await armarCasoUso({ cumplidas : [ cuatroAtras, traspasado ] })
			.casoUso.execute(
				new MarcarDiaUseCaseInputDTO(USUARIO_ID, HABITO_ID, traspasado, true)
			)

		const tres = await armarCasoUso({ cumplidas : [ cuatroAtras, traspasado, antier ] })
			.casoUso.execute(
				new MarcarDiaUseCaseInputDTO(USUARIO_ID, HABITO_ID, antier, true)
			)

		expect(dos.rachaActual).toBe(2)
		expect(tres.rachaActual).toBe(3)
	})

	// El comodin sigue haciendo su trabajo: tapa un hueco DENTRO del tramo.
	it("el comodin cubre un hueco dentro del tramo", async () => {
		const cuatroAtras = FechaHabito.diaAnterior(traspasado)
		// Falta `antier`: el hueco queda entre dos dias verdes.
		const { casoUso } = armarCasoUso({
			cumplidas : [ cuatroAtras, traspasado, ayer ]
		})

		const salida = await casoUso.execute(
			new MarcarDiaUseCaseInputDTO(USUARIO_ID, HABITO_ID, ayer, true)
		)

		expect(salida.rachaActual).toBe(3)
		expect(salida.diasGracia).toContain(antier)
	})

	// Uno al mes: dos huecos seguidos no se pueden tapar y el tramo se corta.
	it("dos huecos seguidos cortan el tramo", async () => {
		const cincoAtras = FechaHabito.restarDias(hoy, 5)
		const { casoUso } = armarCasoUso({ cumplidas : [ cincoAtras, ayer ] })

		const salida = await casoUso.execute(
			new MarcarDiaUseCaseInputDTO(USUARIO_ID, HABITO_ID, ayer, true)
		)

		expect(salida.rachaActual).toBe(1)
	})

	it("la ventana consultada llega hasta hoy", async () => {
		const { casoUso, fechasCumplidasQuery } = armarCasoUso({ cumplidas : [] })

		await casoUso.execute(
			new MarcarDiaUseCaseInputDTO(USUARIO_ID, HABITO_ID, traspasado, true)
		)

		expect(fechasCumplidasQuery.obtener).toHaveBeenCalledWith(
			expect.objectContaining({ hasta : hoy })
		)
	})
})
