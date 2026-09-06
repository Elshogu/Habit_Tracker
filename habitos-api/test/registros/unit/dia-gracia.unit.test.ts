import { ModoFrecuencia } from "@/src/habitos/dominio/enums/frecuencia.enums"
import { DiaGracia } from "@/src/registros/dominio/clases/dia-gracia"
import { Racha } from "@/src/registros/dominio/clases/racha"
import { RachaFrecuencia } from "@/src/registros/dominio/clases/racha-frecuencia"

const diaria = {
	modo : ModoFrecuencia.DIARIO,
	diasSemana : [] as number[],
	vecesPorSemana : 0
}

// 2026-09-07 es lunes. Toda la aritmética de abajo cuelga de ese ancla.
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

describe("DiaGracia", () => {
	it("gasta un solo comodín por mes", () => {
		const gracia = new DiaGracia()

		expect(gracia.gastar("2026-09-10")).toBe(true)
		expect(gracia.gastar("2026-09-20")).toBe(false)
		expect(gracia.gastar("2026-08-15")).toBe(true)
	})

	it("lista las fechas perdonadas de un mes concreto", () => {
		const gracia = new DiaGracia()

		gracia.gastar("2026-09-10")
		gracia.gastar("2026-08-15")

		expect(gracia.perdonadasDelMes("2026-09")).toEqual([ "2026-09-10" ])
		expect(gracia.perdonadasDelMes("2026-08")).toEqual([ "2026-08-15" ])
		expect(gracia.perdonadasDelMes("2026-07")).toEqual([])
	})
})

describe("Racha con día de gracia (modo diario)", () => {
	// Sin comodín este hueco corta el tramo en 2. Es el fallo que la
	// funcionalidad viene a arreglar.
	const conHueco = new Set([
		"2026-09-01", "2026-09-02", "2026-09-03",
		// falta el 4
		"2026-09-05", "2026-09-06"
	])

	it("sin comodín, un hueco corta el tramo", () => {
		expect(Racha.actual(conHueco, "2026-09-06")).toBe(2)
	})

	it("con comodín, el hueco no corta y el tramo entero cuenta", () => {
		expect(Racha.actual(conHueco, "2026-09-06", new DiaGracia())).toBe(5)
	})

	// El comodín salva el tramo, no lo infla: el día perdonado no es verde.
	it("el día perdonado no suma a la racha", () => {
		const gracia = new DiaGracia()

		expect(Racha.actual(conHueco, "2026-09-06", gracia)).toBe(5)
		expect(conHueco.size).toBe(5)
	})

	it("un segundo hueco del mismo mes ya corta", () => {
		const dosHuecos = new Set([
			"2026-09-01",
			// falta el 2
			"2026-09-03",
			// falta el 4
			"2026-09-05", "2026-09-06"
		])

		expect(Racha.actual(dosHuecos, "2026-09-06", new DiaGracia())).toBe(3)
	})

	it("dos huecos en meses distintos se perdonan los dos", () => {
		const unoPorMes = new Set([
			"2026-08-29", "2026-08-30",
			// falta el 31 de agosto
			"2026-09-01", "2026-09-02",
			// falta el 3 de septiembre
			"2026-09-04"
		])

		expect(Racha.actual(unoPorMes, "2026-09-04", new DiaGracia())).toBe(5)
	})

	// Sin esta regla el recorrido se iría hacia atrás perdonando un día por mes
	// para siempre y el bucle no terminaría.
	it("no perdona un hueco que no tiene día verde por detrás", () => {
		const sinPuente = new Set([ "2026-09-05", "2026-09-06" ])

		expect(Racha.actual(sinPuente, "2026-09-06", new DiaGracia())).toBe(2)
	})

	it("no castiga al que todavía no marca hoy", () => {
		const hastaAyer = new Set([ "2026-09-04", "2026-09-05" ])

		expect(Racha.actual(hastaAyer, "2026-09-06", new DiaGracia())).toBe(2)
	})

	it("la mejor racha también usa comodín, y nunca queda por debajo de la actual", () => {
		const actual = Racha.actual(conHueco, "2026-09-06", new DiaGracia())
		const mejor = Racha.mejor(conHueco, true)

		expect(mejor).toBe(5)
		expect(mejor).toBeGreaterThanOrEqual(actual)
	})

	it("sin pedir comodín, la mejor racha se comporta como siempre", () => {
		expect(Racha.mejor(conHueco)).toBe(3)
	})
})

describe("RachaFrecuencia con día de gracia", () => {
	it("modo diario delega y perdona igual", () => {
		const conHueco = new Set([
			"2026-09-01", "2026-09-02", "2026-09-03",
			"2026-09-05", "2026-09-06"
		])

		expect(RachaFrecuencia.actual(conHueco, "2026-09-06", diaria, new DiaGracia())).toBe(5)
	})

	// Lunes 7, viernes 11, lunes 14, viernes 18. Se cae el viernes 11.
	it("días fijos: perdona un día que tocaba y no se marcó", () => {
		const cumplidas = new Set([ "2026-09-07", "2026-09-14", "2026-09-18" ])

		expect(RachaFrecuencia.actual(cumplidas, "2026-09-18", lunesYViernes)).toBe(2)
		expect(
			RachaFrecuencia.actual(cumplidas, "2026-09-18", lunesYViernes, new DiaGracia())
		).toBe(3)
	})

	it("días fijos: un día que no tocaba nunca gasta el comodín", () => {
		// Miércoles 9 y 16 no tocan; no hay ningún fallo real.
		const cumplidas = new Set([ "2026-09-07", "2026-09-11", "2026-09-14", "2026-09-18" ])
		const gracia = new DiaGracia()

		expect(RachaFrecuencia.actual(cumplidas, "2026-09-18", lunesYViernes, gracia)).toBe(4)
		expect(gracia.perdonadasDelMes("2026-09")).toEqual([])
	})

	// Semana del 7: tres días. Semana del 14: sólo dos, falla. Semana del 21:
	// tres otra vez.
	it("N por semana: perdona una semana floja a cuenta del mes de su lunes", () => {
		const cumplidas = new Set([
			"2026-09-07", "2026-09-08", "2026-09-09",
			"2026-09-14", "2026-09-15",
			"2026-09-21", "2026-09-22", "2026-09-23"
		])

		expect(RachaFrecuencia.actual(cumplidas, "2026-09-27", tresPorSemana)).toBe(3)
		expect(
			RachaFrecuencia.actual(cumplidas, "2026-09-27", tresPorSemana, new DiaGracia())
		).toBe(8)
	})

	it("N por semana: una semana vacía no se perdona", () => {
		const cumplidas = new Set([
			"2026-09-07", "2026-09-08", "2026-09-09",
			// semana del 14 entera vacía
			"2026-09-21", "2026-09-22", "2026-09-23"
		])

		expect(
			RachaFrecuencia.actual(cumplidas, "2026-09-27", tresPorSemana, new DiaGracia())
		).toBe(3)
	})

	it("la mejor racha con comodín nunca queda por debajo de la actual", () => {
		const cumplidas = new Set([ "2026-09-07", "2026-09-14", "2026-09-18" ])

		const actual = RachaFrecuencia.actual(
			cumplidas, "2026-09-18", lunesYViernes, new DiaGracia()
		)
		const mejor = RachaFrecuencia.mejor(cumplidas, "2026-09-18", lunesYViernes, true)

		expect(mejor).toBeGreaterThanOrEqual(actual)
	})
})
