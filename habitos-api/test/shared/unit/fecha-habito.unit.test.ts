import { CustomDomainEx } from "@/shared/dominio/clases/excepciones/custom.domain.ex"
import { FechaHabito } from "@/shared/dominio/clases/fecha-habito"

describe("FechaHabito", () => {
	it("acepta una fecha real y rechaza una inventada", () => {
		expect(() => FechaHabito.validarFormato("2026-09-02")).not.toThrow()
		expect(() => FechaHabito.validarFormato("2026-02-30")).toThrow(CustomDomainEx)
		expect(() => FechaHabito.validarFormato("02/09/2026")).toThrow(CustomDomainEx)
	})

	it("deja pasar el día de mañana en UTC por la diferencia horaria", () => {
		const ahora = new Date("2026-09-02T12:00:00.000Z")

		expect(() => FechaHabito.validarNoFutura("2026-09-03", ahora)).not.toThrow()
		expect(() => FechaHabito.validarNoFutura("2026-09-04", ahora)).toThrow(CustomDomainEx)
	})

	it("cuenta los días de meses de distinta longitud", () => {
		expect(FechaHabito.diasDelMes("2026-02")).toBe(28)
		expect(FechaHabito.diasDelMes("2028-02")).toBe(29)
		expect(FechaHabito.diasDelMes("2026-09")).toBe(30)
		expect(FechaHabito.diasDelMes("2026-12")).toBe(31)
	})

	it("retrocede días cruzando el cambio de mes y de año", () => {
		expect(FechaHabito.diaAnterior("2026-09-01")).toBe("2026-08-31")
		expect(FechaHabito.diaAnterior("2026-01-01")).toBe("2025-12-31")
		expect(FechaHabito.restarDias("2026-03-01", 1)).toBe("2026-02-28")
	})
})
