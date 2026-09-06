import { FrecuenciaHabito } from "@/src/habitos/dominio/clases/frecuencia-habito"
import { ModoFrecuencia } from "@/src/habitos/dominio/enums/frecuencia.enums"
import { RachaFrecuencia } from "@/src/registros/dominio/clases/racha-frecuencia"

const diaria = {
	modo : ModoFrecuencia.DIARIO,
	diasSemana : [] as number[],
	vecesPorSemana : 0
}

// 2026-09-07 es lunes. Toda la aritmética de abajo cuelga de ese ancla.
const LUNES = "2026-09-07"
const MARTES = "2026-09-08"
const MIERCOLES = "2026-09-09"
const JUEVES = "2026-09-10"
const VIERNES = "2026-09-11"
const SABADO = "2026-09-12"
const DOMINGO = "2026-09-13"

const lunesSiguiente = "2026-09-14"
const miercolesSiguiente = "2026-09-16"
const viernesSiguiente = "2026-09-18"

describe("FrecuenciaHabito", () => {
	it("sitúa el lunes de cada día de la semana", () => {
		for(const fecha of [ LUNES, MIERCOLES, SABADO, DOMINGO ]){
			expect(FrecuenciaHabito.lunesDe(fecha)).toBe(LUNES)
		}
	})

	// El fallo clásico: getUTCDay da 0 para domingo, y un cálculo ingenuo lo
	// manda a la semana siguiente en vez de a la que acaba de terminar.
	it("mete el domingo en la semana que termina, no en la que empieza", () => {
		expect(FrecuenciaHabito.lunesDe(DOMINGO)).toBe(LUNES)
		expect(FrecuenciaHabito.lunesDe(lunesSiguiente)).toBe(lunesSiguiente)
	})

	it("dice qué días tocan según el modo", () => {
		const lunesYViernes = {
			modo : ModoFrecuencia.DIAS_SEMANA,
			diasSemana : [ 1, 5 ],
			vecesPorSemana : 0
		}

		expect(FrecuenciaHabito.toca(lunesYViernes, LUNES)).toBe(true)
		expect(FrecuenciaHabito.toca(lunesYViernes, VIERNES)).toBe(true)
		expect(FrecuenciaHabito.toca(lunesYViernes, MARTES)).toBe(false)
		// En los otros modos cuenta cualquier día.
		expect(FrecuenciaHabito.toca(diaria, MARTES)).toBe(true)
	})

	it("limpia los restos del modo anterior", () => {
		const limpia = FrecuenciaHabito.limpiar({
			modo : ModoFrecuencia.DIARIO,
			diasSemana : [ 1, 3 ],
			vecesPorSemana : 4
		})

		expect(limpia.diasSemana).toEqual([])
		expect(limpia.vecesPorSemana).toBe(0)
	})

	it("trata un hábito sin frecuencia como diario", () => {
		expect(FrecuenciaHabito.desdeDocumento(undefined).modo).toBe(ModoFrecuencia.DIARIO)
		expect(FrecuenciaHabito.desdeDocumento(null).modo).toBe(ModoFrecuencia.DIARIO)
	})
})

describe("RachaFrecuencia en modo DIAS_SEMANA", () => {
	const lunMieVie = {
		modo : ModoFrecuencia.DIAS_SEMANA,
		diasSemana : [ 1, 3, 5 ],
		vecesPorSemana : 0
	}

	// Lo que motivó toda la función: descansar el fin de semana no puede
	// romper la racha de un hábito que sólo toca entre semana.
	it("no rompe la racha por los días que no tocan", () => {
		const cumplidas = new Set([ LUNES, MIERCOLES, VIERNES, lunesSiguiente ])

		expect(RachaFrecuencia.actual(cumplidas, lunesSiguiente, lunMieVie)).toBe(4)
	})

	it("rompe la racha al fallar un día que sí tocaba", () => {
		const cumplidas = new Set([ LUNES, VIERNES ])

		// El miércoles tocaba y está vacío: sólo cuenta el viernes.
		expect(RachaFrecuencia.actual(cumplidas, VIERNES, lunMieVie)).toBe(1)
	})

	it("no cuenta como fallo el día de hoy si aún no se ha marcado", () => {
		const cumplidas = new Set([ LUNES, MIERCOLES ])

		// Hoy es viernes y toca, pero el día no ha terminado.
		expect(RachaFrecuencia.actual(cumplidas, VIERNES, lunMieVie)).toBe(2)
	})

	it("ignora un día marcado que no tocaba", () => {
		const cumplidas = new Set([ LUNES, MARTES, MIERCOLES ])

		// El martes no toca: ni suma ni estorba.
		expect(RachaFrecuencia.actual(cumplidas, MIERCOLES, lunMieVie)).toBe(2)
	})

	it("encuentra la mejor racha aunque no sea la actual", () => {
		const cumplidas = new Set([
			LUNES, MIERCOLES, VIERNES, lunesSiguiente, miercolesSiguiente
		])

		expect(RachaFrecuencia.mejor(cumplidas, viernesSiguiente, lunMieVie)).toBe(5)
	})
})

describe("RachaFrecuencia en modo VECES_SEMANA", () => {
	const tresPorSemana = {
		modo : ModoFrecuencia.VECES_SEMANA,
		diasSemana : [] as number[],
		vecesPorSemana : 3
	}

	it("cuenta los días de las semanas que llegaron al número", () => {
		const cumplidas = new Set([ LUNES, MIERCOLES, VIERNES ])

		expect(RachaFrecuencia.actual(cumplidas, DOMINGO, tresPorSemana)).toBe(3)
	})

	it("da igual qué días sean, mientras salgan las veces", () => {
		const cumplidas = new Set([ MARTES, SABADO, DOMINGO ])

		expect(RachaFrecuencia.actual(cumplidas, DOMINGO, tresPorSemana)).toBe(3)
	})

	it("no cuenta una semana que no llegó al número", () => {
		const cumplidas = new Set([ LUNES, MARTES ])

		expect(RachaFrecuencia.actual(cumplidas, DOMINGO, tresPorSemana)).toBe(0)
	})

	// La semana en curso no puede fallar todavía, igual que hoy no cuenta como
	// fallo hasta que termina el día.
	it("no rompe la racha por una semana en curso todavía incompleta", () => {
		const cumplidas = new Set([
			LUNES, MIERCOLES, VIERNES,
			lunesSiguiente
		])

		// Estamos en el miércoles de la segunda semana: sólo lleva 1 de 3, pero
		// la semana anterior sí cumplió.
		expect(RachaFrecuencia.actual(cumplidas, miercolesSiguiente, tresPorSemana)).toBe(3)
	})

	it("encadena semanas cumplidas sumando sus días", () => {
		const cumplidas = new Set([
			LUNES, MIERCOLES, VIERNES,
			lunesSiguiente, miercolesSiguiente, viernesSiguiente
		])

		expect(RachaFrecuencia.actual(cumplidas, viernesSiguiente, tresPorSemana)).toBe(6)
	})

	it("una semana de más cuenta todos sus días", () => {
		const cumplidas = new Set([ LUNES, MARTES, MIERCOLES, JUEVES, VIERNES ])

		expect(RachaFrecuencia.actual(cumplidas, DOMINGO, tresPorSemana)).toBe(5)
	})
})

describe("RachaFrecuencia en modo DIARIO", () => {
	it("se comporta igual que antes de existir las frecuencias", () => {
		const cumplidas = new Set([ LUNES, MARTES, MIERCOLES ])

		expect(RachaFrecuencia.actual(cumplidas, MIERCOLES, diaria)).toBe(3)
		expect(RachaFrecuencia.mejor(cumplidas, MIERCOLES, diaria)).toBe(3)
	})

	it("un hueco rompe la racha", () => {
		const cumplidas = new Set([ LUNES, MIERCOLES ])

		expect(RachaFrecuencia.actual(cumplidas, MIERCOLES, diaria)).toBe(1)
	})
})
