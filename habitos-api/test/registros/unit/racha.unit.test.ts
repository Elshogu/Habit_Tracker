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

	// Un rojo no es un verde borrado: es un dia que no cuenta. La racha se mide
	// hasta el ultimo verde, asi que marcar en rojo un dia POSTERIOR al tramo no
	// lo toca.
	it("un dia en rojo despues del tramo no reinicia la racha", () => {
		const cumplidas = new Set([
			"2026-09-05", "2026-09-06", "2026-09-07", "2026-09-08", "2026-09-09"
		])
		// El 10 en rojo: no entra en `cumplidas`, que solo trae los verdes.
		const hasta = Racha.ultimaCumplida(cumplidas) ?? "2026-09-10"

		expect(Racha.actual(cumplidas, hasta)).toBe(5)
	})

	// La racha no se reinicia al cambiar de mes: el tramo es de dias seguidos,
	// y el 1 va detras del 31 como cualquier otro dia.
	it("no se reinicia al cruzar de mes", () => {
		const cumplidas = new Set([
			"2026-08-29", "2026-08-30", "2026-08-31", "2026-09-01", "2026-09-02"
		])

		expect(Racha.actual(cumplidas, "2026-09-02")).toBe(5)
		expect(Racha.mejor(cumplidas)).toBe(5)
	})

	it("cruza de mes tambien con el comodin tapando el hueco", () => {
		// Falta el 31 de agosto, justo en la frontera, y se perdono.
		const cumplidas = new Set([
			"2026-08-29", "2026-08-30", "2026-09-01", "2026-09-02"
		])

		expect(Racha.actual(cumplidas, "2026-09-02", new Set([ "2026-08-31" ]))).toBe(4)
	})

	// Un dia en rojo SIN comodin corta el tramo: es un fallo declarado, no un
	// hueco. Antes el comodin se gastaba solo y el rojo pasaba desapercibido.
	it("un rojo sin comodin corta el tramo", () => {
		const cumplidas = new Set([
			"2026-09-05", "2026-09-06", "2026-09-08", "2026-09-09"
		])

		expect(Racha.actual(cumplidas, "2026-09-09")).toBe(2)
	})

	it("el mismo rojo, perdonado, no corta", () => {
		const cumplidas = new Set([
			"2026-09-05", "2026-09-06", "2026-09-08", "2026-09-09"
		])

		expect(Racha.actual(cumplidas, "2026-09-09", new Set([ "2026-09-07" ]))).toBe(4)
	})

	it("da el ultimo dia verde, y null si no hay ninguno", () => {
		expect(Racha.ultimaCumplida(new Set([ "2026-08-31", "2026-09-02", "2026-09-01" ])))
			.toBe("2026-09-02")
		expect(Racha.ultimaCumplida(new Set())).toBeNull()
	})

	it("otorga los emblemas acumulados hasta el umbral alcanzado", () => {
		expect(Racha.emblemasAlcanzados(2)).toEqual([])
		expect(Racha.emblemasAlcanzados(7)).toEqual([ "racha3", "racha7" ])
		expect(Racha.emblemasAlcanzados(30)).toEqual([ "racha3", "racha7", "racha14", "racha30" ])
	})
})
