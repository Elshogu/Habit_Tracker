import { CustomDomainEx } from "@/shared/dominio/clases/excepciones/custom.domain.ex"
import { PerfilReglas } from "@/src/perfil/dominio/clases/perfil-reglas"

describe("PerfilReglas.validarFoto", () => {
	it("acepta una cadena vacía: quitar la foto es válido", () => {
		expect(() => PerfilReglas.validarFoto("")).not.toThrow()
	})

	it("acepta un data URI de imagen, que es lo que manda la app", () => {
		expect(() => PerfilReglas.validarFoto("data:image/jpeg;base64,/9j/4AAQ")).not.toThrow()
		expect(() => PerfilReglas.validarFoto("data:image/png;base64,iVBORw0K")).not.toThrow()
	})

	it("acepta el avatar de Google", () => {
		expect(() =>
			PerfilReglas.validarFoto("https://lh3.googleusercontent.com/a/ACg8ocJ=s96-c")
		).not.toThrow()
	})

	// El peligro real: la pantalla de amigos carga esta URL en el teléfono de
	// otra persona, así que un host libre entrega su IP y la hora al dueño.
	it("rechaza un host cualquiera por https", () => {
		expect(() => PerfilReglas.validarFoto("https://atacante.com/pixel.png"))
			.toThrow(CustomDomainEx)
	})

	it("rechaza un host que solo imita el prefijo de Google", () => {
		expect(() =>
			PerfilReglas.validarFoto("https://lh3.googleusercontent.com.atacante.com/p.png")
		).toThrow(CustomDomainEx)
	})

	it("rechaza al colar el host permitido en la ruta o en el usuario", () => {
		expect(() => PerfilReglas.validarFoto("https://atacante.com/lh3.googleusercontent.com"))
			.toThrow(CustomDomainEx)
		expect(() => PerfilReglas.validarFoto("https://lh3.googleusercontent.com@atacante.com/p"))
			.toThrow(CustomDomainEx)
	})

	it("rechaza esquemas que no son https", () => {
		expect(() => PerfilReglas.validarFoto("javascript:alert(1)")).toThrow(CustomDomainEx)
		expect(() => PerfilReglas.validarFoto("http://lh3.googleusercontent.com/p.png"))
			.toThrow(CustomDomainEx)
		expect(() => PerfilReglas.validarFoto("data:text/html;base64,PHNjcmlwdD4="))
			.toThrow(CustomDomainEx)
	})

	it("rechaza una foto que pasa del tamaño máximo", () => {
		expect(() => PerfilReglas.validarFoto("data:image/png;base64," + "A".repeat(400_001)))
			.toThrow(CustomDomainEx)
	})
})
