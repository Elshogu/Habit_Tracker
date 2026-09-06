import { CustomDomainEx } from "@/shared/dominio/clases/excepciones/custom.domain.ex"
import { HabitoReglas } from "@/src/habitos/dominio/clases/habito-reglas"

describe("HabitoReglas.validarRecordatorio", () => {
	it("acepta null: no recordar nada es válido", () => {
		expect(() => HabitoReglas.validarRecordatorio(null)).not.toThrow()
	})

	it("acepta horas correctas en las fronteras del día", () => {
		for(const hora of [ "00:00", "09:05", "13:30", "23:59" ]){
			expect(() => HabitoReglas.validarRecordatorio(hora)).not.toThrow()
		}
	})

	it("rechaza horas fuera de rango", () => {
		for(const hora of [ "24:00", "25:30", "12:60", "-1:00" ]){
			expect(() => HabitoReglas.validarRecordatorio(hora)).toThrow(CustomDomainEx)
		}
	})

	it("rechaza formatos que no son HH:MM", () => {
		for(const hora of [ "9:05", "09:5", "0905", "09-05", "09:05:00", "manana", "" ]){
			expect(() => HabitoReglas.validarRecordatorio(hora)).toThrow(CustomDomainEx)
		}
	})

	// El campo viaja del cliente al servidor: no puede colarse nada que luego
	// acabe en el programador de avisos del teléfono.
	it("rechaza texto con contenido colado alrededor de una hora válida", () => {
		for(const hora of [ " 09:05", "09:05 ", "09:05\n23:00", "a09:05" ]){
			expect(() => HabitoReglas.validarRecordatorio(hora)).toThrow(CustomDomainEx)
		}
	})
})
