import { AuthService } from "@/src/auth/infraestructura/clases/servicios/auth.service"
import { AuthServiceInfraEx } from "@/src/auth/infraestructura/clases/excepciones/servicios/auth.service.infra.ex"

const USUARIO_ID = "6650000000000000000000a1"

const usuarioDocumento = {
	_id : { toHexString : () => USUARIO_ID },
	correo : "persona@demo.local",
	nombre : "Persona",
	fotoUrl : "",
	onboardingCompletado : true,
	mesObligatoriosVigente : new Date().toISOString().slice(0, 7)
}

const tokenService = {
	FirmarAcceso : jest.fn().mockResolvedValue("access-firmado"),
	VerificarAcceso : jest.fn(),
	GenerarRefresh : jest.fn().mockReturnValue("refresh-nuevo"),
	HashRefresh : jest.fn().mockImplementation((valor : string) => `hash:${valor}`),
	FechaExpiracionRefresh : jest.fn().mockReturnValue(new Date("2027-01-01"))
}

const armarServicio = (opciones : {
	rotado? : unknown,
	sesionVieja? : unknown
} = {}) => {
	const sesionRotarRepository = { Execute : jest.fn().mockResolvedValue(opciones.rotado ?? null) }
	const sesionPorRefreshQuery = { obtener : jest.fn().mockResolvedValue(opciones.sesionVieja ?? null) }
	const sesionesRevocarUsuarioRepository = { Execute : jest.fn().mockResolvedValue(undefined) }
	const usuarioPorIdQuery = { obtener : jest.fn().mockResolvedValue(usuarioDocumento) }

	const servicio = new AuthService(
		{ Verificar : jest.fn() } as never,
		tokenService as never,
		{ Execute : jest.fn().mockResolvedValue(usuarioDocumento) } as never,
		{ Execute : jest.fn().mockResolvedValue(undefined) } as never,
		sesionRotarRepository as never,
		{ Execute : jest.fn().mockResolvedValue(undefined) } as never,
		sesionesRevocarUsuarioRepository as never,
		sesionPorRefreshQuery as never,
		usuarioPorIdQuery as never
	)

	return { servicio, sesionRotarRepository, sesionesRevocarUsuarioRepository }
}

describe("AuthService.Refrescar", () => {
	it("rota el refresh token y entrega uno nuevo", async () => {
		const { servicio, sesionRotarRepository } = armarServicio({
			rotado : { usuarioId : { toHexString : () => USUARIO_ID } }
		})

		const salida = await servicio.Refrescar("refresh-viejo", "android")

		expect(salida.refreshToken).toBe("refresh-nuevo")
		expect(salida.accessToken).toBe("access-firmado")
		expect(sesionRotarRepository.Execute).toHaveBeenCalledWith(expect.objectContaining({
			hashAnterior : "hash:refresh-viejo",
			hashNuevo : "hash:refresh-nuevo"
		}))
	})

	it("revoca todas las sesiones cuando alguien reusa un token ya rotado", async () => {
		const { servicio, sesionesRevocarUsuarioRepository } = armarServicio({
			rotado : null,
			sesionVieja : { usuarioId : { toHexString : () => USUARIO_ID } }
		})

		await expect(servicio.Refrescar("refresh-viejo", "android"))
			.rejects.toBeInstanceOf(AuthServiceInfraEx)

		expect(sesionesRevocarUsuarioRepository.Execute)
			.toHaveBeenCalledWith({ usuarioId : USUARIO_ID })
	})

	it("no revoca nada si el token simplemente nunca existió", async () => {
		const { servicio, sesionesRevocarUsuarioRepository } = armarServicio({
			rotado : null,
			sesionVieja : null
		})

		await expect(servicio.Refrescar("inventado", "android"))
			.rejects.toBeInstanceOf(AuthServiceInfraEx)

		expect(sesionesRevocarUsuarioRepository.Execute).not.toHaveBeenCalled()
	})
})
