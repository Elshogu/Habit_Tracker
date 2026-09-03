import { Racha } from "@/src/registros/dominio/clases/racha"

describe("Racha", () => {
	it("cuenta los días consecutivos que terminan hoy", () => {
		const cumplidas = new Set([ "2026-08-31", "2026-09-01", "2026-09-02" ])

		expect(Racha.actual(cumplidas, "2026-09-02")).toBe(3)
	})

	it("no castiga al que todavía no marca hoy", () => {
		const cumplidas = new Set([ "2026-08-31", "2026-09-01" ])

		expect(Racha.actual(cumplidas, "2026-09-02")).toBe(2)
	})

	it("se corta con un hueco", () => {
		const cumplidas = new Set([ "2026-08-28", "2026-09-01", "2026-09-02" ])

		expect(Racha.actual(cumplidas, "2026-09-02")).toBe(2)
	})

	it("encuentra la mejor racha histórica aunque no sea la actual", () => {
		const cumplidas = new Set([
			"2026-07-01", "2026-07-02", "2026-07-03", "2026-07-04",
			"2026-09-01", "2026-09-02"
		])

		expect(Racha.mejor(cumplidas)).toBe(4)
	})

	it("otorga los emblemas acumulados hasta el umbral alcanzado", () => {
		expect(Racha.emblemasAlcanzados(2)).toEqual([])
		expect(Racha.emblemasAlcanzados(7)).toEqual([ "racha3", "racha7" ])
		expect(Racha.emblemasAlcanzados(30)).toEqual([ "racha3", "racha7", "racha14", "racha30" ])
	})
})
