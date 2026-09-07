import { ModoFrecuencia } from "@/src/habitos/dominio/enums/frecuencia.enums"
import { Racha } from "@/src/registros/dominio/clases/racha"
import { RachaFrecuencia } from "@/src/registros/dominio/clases/racha-frecuencia"

const diaria = {
	modo : ModoFrecuencia.DIARIO,
	diasSemana : [] as number[],
	vecesPorSemana : 0
}

// 2026-09-07 es lunes.
const lunesYViernes = {
	modo : ModoFrecuencia.DIAS_SEMANA,
	diasSemana : [ 1, 5 ],
	vecesPorSemana : 0
}

const tresPorSemana = {
	modo : ModoFrecuencia.VECES_SEMANA,
	diasSemana : [] as number[],
	vecesPorSemana : 3
}

// El comodin dejo de deducirse solo: ahora el usuario decide gastarlo al fallar
// y la decision se guarda. El dominio solo lee que dias quedaron perdonados.
describe("El comodin como decision guardada", () => {
	const conHueco = new Set([
		"2026-09-01", "2026-09-02", "2026-09-03",
		// el 4 fallo
		"2026-09-05", "2026-09-06"
	])

	it("sin perdonar, el fallo corta el tramo", () => {
		expect(Racha.actual(conHueco, "2026-09-06")).toBe(2)
	})

	it("perdonado, el tramo entero cuenta", () => {
		expect(Racha.actual(conHueco, "2026-09-06", new Set([ "2026-09-04" ]))).toBe(5)
	})

	// El comodin salva el tramo, no lo infla: el dia perdonado no es verde.
	it("el dia perdonado no suma a la racha", () => {
		expect(Racha.actual(conHueco, "2026-09-06", new Set([ "2026-09-04" ]))).toBe(5)
		expect(conHueco.size).toBe(5)
	})

	it("un segundo fallo sin perdonar sigue cortando", () => {
		const dosHuecos = new Set([
			"2026-09-01",
			// el 2 fallo y se perdono
			"2026-09-03",
			// el 4 fallo y NO se perdono
			"2026-09-05", "2026-09-06"
		])

		expect(Racha.actual(dosHuecos, "2026-09-06", new Set([ "2026-09-02" ]))).toBe(2)
	})

	it("no hace falta un verde detras para que el perdon valga", () => {
		// Quien falla su primer dia y gasta el comodin no pierde lo que venga
		// despues por no tener nada detras.
		const soloDespues = new Set([ "2026-09-05", "2026-09-06" ])

		expect(Racha.actual(soloDespues, "2026-09-06", new Set([ "2026-09-04" ]))).toBe(2)
	})

	it("la mejor racha tambien cuenta con los perdonados", () => {
		expect(Racha.mejor(conHueco)).toBe(3)
		expect(Racha.mejor(conHueco, new Set([ "2026-09-04" ]))).toBe(5)
	})
})

describe("RachaFrecuencia con perdonados", () => {
	it("modo diario delega y perdona igual", () => {
		const conHueco = new Set([
			"2026-09-01", "2026-09-02", "2026-09-03",
			"2026-09-05", "2026-09-06"
		])

		expect(
			RachaFrecuencia.actual(conHueco, "2026-09-06", diaria, new Set([ "2026-09-04" ]))
		).toBe(5)
	})

	// Lunes 7, viernes 11, lunes 14, viernes 18. Se cae el viernes 11.
	it("dias fijos: perdona un dia que tocaba y no se marco", () => {
		const cumplidas = new Set([ "2026-09-07", "2026-09-14", "2026-09-18" ])

		expect(RachaFrecuencia.actual(cumplidas, "2026-09-18", lunesYViernes)).toBe(2)
		expect(
			RachaFrecuencia.actual(cumplidas, "2026-09-18", lunesYViernes, new Set([ "2026-09-11" ]))
		).toBe(3)
	})

	it("dias fijos: un dia que no tocaba no hace falta perdonarlo", () => {
		// Miercoles 9 y 16 no tocan; no hay ningun fallo real.
		const cumplidas = new Set([ "2026-09-07", "2026-09-11", "2026-09-14", "2026-09-18" ])

		expect(RachaFrecuencia.actual(cumplidas, "2026-09-18", lunesYViernes)).toBe(4)
	})

	// Semana del 7: tres dias. Semana del 14: solo dos, falla. Semana del 21: tres.
	it("N por semana: perdona una semana floja por su lunes", () => {
		const cumplidas = new Set([
			"2026-09-07", "2026-09-08", "2026-09-09",
			"2026-09-14", "2026-09-15",
			"2026-09-21", "2026-09-22", "2026-09-23"
		])

		expect(RachaFrecuencia.actual(cumplidas, "2026-09-27", tresPorSemana)).toBe(3)
		expect(
			RachaFrecuencia.actual(cumplidas, "2026-09-27", tresPorSemana, new Set([ "2026-09-14" ]))
		).toBe(8)
	})
})
