import { CompletarOnboardingUseCase } from "@/src/habitos/aplicacion/clases/casosUso/completar-onboarding.use-case"
import { CompletarOnboardingUseCaseInputDTO } from "@/src/habitos/aplicacion/clases/dtos/casosUso/completarOnboarding/completar-onboarding.use-case.input.dto"
import { HabitoAppEx } from "@/src/habitos/aplicacion/clases/excepciones/habito.app.ex"

const USUARIO_ID = "6650000000000000000000a1"

const habito = (nombre : string) => ({ nombre, icono : "agua", color : "ambar" })

const armarCasoUso = (activos : unknown[] = []) => {
	const habitosActivosQuery = { obtener : jest.fn().mockResolvedValue(activos) }
	const habitosInsertarRepository = {
		Execute : jest.fn().mockImplementation((input : { habitos : unknown[] }) =>
			Promise.resolve(input.habitos.map((habitoNuevo : any, indice) => ({
				_id : { toHexString : () => `id-${indice}` },
				...habitoNuevo,
				orden : indice
			})))
		)
	}
	const usuarioMarcarOnboardingRepository = { Execute : jest.fn().mockResolvedValue(undefined) }

	const casoUso = new CompletarOnboardingUseCase(
		habitosActivosQuery as never,
		habitosInsertarRepository as never,
		usuarioMarcarOnboardingRepository as never
	)

	return { casoUso, habitosInsertarRepository, usuarioMarcarOnboardingRepository }
}

describe("CompletarOnboardingUseCase", () => {
	it("exige exactamente dos obligatorios", async () => {
		const { casoUso } = armarCasoUso()

		await expect(
			casoUso.execute(new CompletarOnboardingUseCaseInputDTO(
				USUARIO_ID,
				[ habito("Agua") ],
				[]
			))
		).rejects.toBeInstanceOf(HabitoAppEx)
	})

	it("no deja pasar más de cinco opcionales", async () => {
		const { casoUso } = armarCasoUso()

		await expect(
			casoUso.execute(new CompletarOnboardingUseCaseInputDTO(
				USUARIO_ID,
				[ habito("Agua"), habito("Leer") ],
				[ habito("a"), habito("b"), habito("c"), habito("d"), habito("e"), habito("f") ]
			))
		).rejects.toBeInstanceOf(HabitoAppEx)
	})

	it("rechaza un icono fuera del catálogo", async () => {
		const { casoUso } = armarCasoUso()

		await expect(
			casoUso.execute(new CompletarOnboardingUseCaseInputDTO(
				USUARIO_ID,
				[ { nombre : "Agua", icono : "dragon", color : "ambar" }, habito("Leer") ],
				[]
			))
		).rejects.toBeInstanceOf(HabitoAppEx)
	})

	it("no repite el onboarding si el usuario ya tiene hábitos", async () => {
		const { casoUso, habitosInsertarRepository } = armarCasoUso([ { nombre : "Agua" } ])

		await expect(
			casoUso.execute(new CompletarOnboardingUseCaseInputDTO(
				USUARIO_ID,
				[ habito("Agua"), habito("Leer") ],
				[]
			))
		).rejects.toBeInstanceOf(HabitoAppEx)

		expect(habitosInsertarRepository.Execute).not.toHaveBeenCalled()
	})

	it("guarda los dos obligatorios con el mes vigente y cierra el onboarding", async () => {
		const { casoUso, habitosInsertarRepository, usuarioMarcarOnboardingRepository } = armarCasoUso()

		const salida = await casoUso.execute(new CompletarOnboardingUseCaseInputDTO(
			USUARIO_ID,
			[ habito("Agua"), habito("Leer") ],
			[ habito("Gym") ]
		))

		const insertados = habitosInsertarRepository.Execute.mock.calls[0][0]

		expect(insertados.habitos).toHaveLength(3)
		expect(insertados.habitos.filter((h : any) => h.tipo === "obligatorio")).toHaveLength(2)
		expect(insertados.habitos[0].mesAsignado).toBe(salida.mesVigente)
		expect(insertados.habitos[2].mesAsignado).toBeNull()
		expect(usuarioMarcarOnboardingRepository.Execute).toHaveBeenCalledWith({
			usuarioId : USUARIO_ID,
			mesObligatoriosVigente : salida.mesVigente
		})
	})
})
