import { ModoFrecuencia } from "@/src/habitos/dominio/enums/frecuencia.enums"
import { Cumplimiento } from "@/src/registros/dominio/clases/cumplimiento"

const diaria = {
	modo : ModoFrecuencia.DIARIO,
	diasSemana : [] as number[],
	vecesPorSemana : 0
}

// 2026-09-07 es lunes; 2026-09-13, domingo.
const LUNES = "2026-09-07"
const DOMINGO = "2026-09-13"
const LUNES_SIGUIENTE = "2026-09-14"
const DOMINGO_SIGUIENTE = "2026-09-20"

describe("Cumplimiento.diasQueTocaban", () => {
	it("en diario cuenta todos los días del tramo, extremos incluidos", () => {
		expect(Cumplimiento.diasQueTocaban(diaria, LUNES, DOMINGO)).toBe(7)
		expect(Cumplimiento.diasQueTocaban(diaria, LUNES, LUNES)).toBe(1)
	})

	it("devuelve cero si el tramo está del revés", () => {
		expect(Cumplimiento.diasQueTocaban(diaria, DOMINGO, LUNES)).toBe(0)
	})

	// Es la razón de existir de esta clase: contra el calendario entero, un
	// hábito de tres días por semana no pasaría del 43 % aunque no fallara uno.
	it("en días fijos sólo cuenta los días que tocan", () => {
		const lunMieVie = {
			modo : ModoFrecuencia.DIAS_SEMANA,
			diasSemana : [ 1, 3, 5 ],
			vecesPorSemana : 0
		}

		expect(Cumplimiento.diasQueTocaban(lunMieVie, LUNES, DOMINGO)).toBe(3)
		expect(Cumplimiento.diasQueTocaban(lunMieVie, LUNES, DOMINGO_SIGUIENTE)).toBe(6)
	})

	it("en N por semana cuenta el objetivo por cada semana tocada", () => {
		const tresPorSemana = {
			modo : ModoFrecuencia.VECES_SEMANA,
			diasSemana : [] as number[],
			vecesPorSemana : 3
		}

		expect(Cumplimiento.diasQueTocaban(tresPorSemana, LUNES, DOMINGO)).toBe(3)
		expect(Cumplimiento.diasQueTocaban(tresPorSemana, LUNES, LUNES_SIGUIENTE)).toBe(6)
	})

	// Una semana a medias pide su número igual: si no, el porcentaje daría un
	// salto cada lunes al aparecer de golpe un objetivo nuevo.
	it("una semana empezada cuenta entera", () => {
		const dosPorSemana = {
			modo : ModoFrecuencia.VECES_SEMANA,
			diasSemana : [] as number[],
			vecesPorSemana : 2
		}

		expect(Cumplimiento.diasQueTocaban(dosPorSemana, LUNES, LUNES)).toBe(2)
	})
})

describe("Cumplimiento.porcentaje", () => {
	it("redondea al entero más cercano", () => {
		expect(Cumplimiento.porcentaje(1, 3)).toBe(33)
		expect(Cumplimiento.porcentaje(2, 3)).toBe(67)
		expect(Cumplimiento.porcentaje(3, 3)).toBe(100)
	})

	it("sin días que tocaran devuelve cero, no una división por cero", () => {
		expect(Cumplimiento.porcentaje(0, 0)).toBe(0)
		expect(Cumplimiento.porcentaje(5, 0)).toBe(0)
	})

	// Marcar de más un día que no tocaba puede dejar más cumplidos que
	// objetivos. Un 120 % se leería como un error de la app.
	it("no pasa de 100 aunque haya más cumplidos que días", () => {
		expect(Cumplimiento.porcentaje(9, 6)).toBe(100)
	})
})
