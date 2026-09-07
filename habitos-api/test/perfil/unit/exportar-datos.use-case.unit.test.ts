import { ExportarDatosUseCase } from "@/src/perfil/aplicacion/clases/casosUso/exportar-datos.use-case"
import { ExportarDatosUseCaseInputDTO } from "@/src/perfil/aplicacion/clases/dtos/casosUso/exportarDatos/exportar-datos.use-case.input.dto"
import { PerfilAppEx } from "@/src/perfil/aplicacion/clases/excepciones/perfil.app.ex"
import { EstadoHabito, TipoHabito } from "@/src/habitos/dominio/enums/habito.enums"
import { ModoFrecuencia } from "@/src/habitos/dominio/enums/frecuencia.enums"
import { ObjectId } from "mongodb"

const USUARIO_ID = "6650000000000000000000a1"
const HABITO_ID = new ObjectId("6650000000000000000000b2")

const usuarioPorDefecto = {
	_id : new ObjectId(USUARIO_ID),
	// Estos dos no deben acabar nunca en el archivo.
	googleSub : "google-sub-secreto",
	correo : "alguien@example.com",
	nombre : "Alguien",
	fotoUrl : "https://example.com/foto.png",
	creadoEn : new Date("2026-01-01T10:00:00.000Z"),
	ultimoAcceso : new Date("2026-09-07T10:00:00.000Z"),
	onboardingCompletado : true,
	mesObligatoriosVigente : "2026-09"
}

const habitoPorDefecto = {
	_id : HABITO_ID,
	usuarioId : new ObjectId(USUARIO_ID),
	nombre : "Agua",
	icono : "agua",
	color : "ambar",
	tipo : TipoHabito.OBLIGATORIO,
	mesAsignado : "2026-09",
	estado : EstadoHabito.ACTIVO,
	orden : 0,
	creadoEn : new Date("2026-09-01T10:00:00.000Z"),
	archivadoEn : null,
	privado : false,
	recordatorio : "08:00"
}

const armarCasoUso = (opciones : {
	usuario? : unknown,
	habitos? : unknown[],
	dias? : unknown[],
	emblemas? : unknown[]
} = {}) => {
	const usuario = "usuario" in opciones ? opciones.usuario : usuarioPorDefecto

	const perfilQuery = { obtener : jest.fn().mockResolvedValue(usuario) }
	const exportacionHabitosQuery = {
		obtener : jest.fn().mockResolvedValue(opciones.habitos ?? [ habitoPorDefecto ])
	}
	const exportacionRegistrosQuery = {
		obtener : jest.fn().mockResolvedValue(opciones.dias ?? [])
	}
	const emblemasUsuarioQuery = {
		obtener : jest.fn().mockResolvedValue(opciones.emblemas ?? [])
	}

	const casoUso = new ExportarDatosUseCase(
		perfilQuery as never,
		exportacionHabitosQuery as never,
		exportacionRegistrosQuery as never,
		emblemasUsuarioQuery as never
	)

	return {
		casoUso,
		perfilQuery,
		exportacionHabitosQuery,
		exportacionRegistrosQuery,
		emblemasUsuarioQuery
	}
}

describe("ExportarDatosUseCase", () => {
	it("rechaza una cuenta que ya no existe", async () => {
		const { casoUso } = armarCasoUso({ usuario : null })

		await expect(
			casoUso.execute(new ExportarDatosUseCaseInputDTO(USUARIO_ID))
		).rejects.toBeInstanceOf(PerfilAppEx)
	})

	// Lo importante de esta prueba: el googleSub identifica la cuenta de Google
	// y no pinta nada en una exportacion. Si algun dia alguien amplia el perfil
	// exportado copiando el documento entero, esto lo detiene.
	it("no filtra el googleSub ni ningun campo de sesion", async () => {
		const { casoUso } = armarCasoUso()

		const salida = await casoUso.execute(new ExportarDatosUseCaseInputDTO(USUARIO_ID))
		const comoTexto = JSON.stringify(salida)

		expect(comoTexto).not.toContain("google-sub-secreto")
		expect(comoTexto).not.toContain("googleSub")
		expect(comoTexto).not.toContain("refreshToken")
		expect(Object.keys(salida.perfil).sort()).toEqual([
			"correo", "creadoEn", "mesObligatoriosVigente", "nombre"
		])
	})

	it("todas las consultas van filtradas por el usuario del token", async () => {
		const {
			casoUso,
			perfilQuery,
			exportacionHabitosQuery,
			exportacionRegistrosQuery,
			emblemasUsuarioQuery
		} = armarCasoUso()

		await casoUso.execute(new ExportarDatosUseCaseInputDTO(USUARIO_ID))

		for(const consulta of [
			perfilQuery,
			exportacionHabitosQuery,
			exportacionRegistrosQuery,
			emblemasUsuarioQuery
		]){
			expect(consulta.obtener).toHaveBeenCalledWith(USUARIO_ID)
		}
	})

	it("incluye los habitos archivados, no solo los activos", async () => {
		const archivado = {
			...habitoPorDefecto,
			_id : new ObjectId("6650000000000000000000c3"),
			nombre : "Correr",
			estado : EstadoHabito.ARCHIVADO,
			archivadoEn : new Date("2026-08-15T10:00:00.000Z")
		}

		const { casoUso } = armarCasoUso({ habitos : [ habitoPorDefecto, archivado ] })

		const salida = await casoUso.execute(new ExportarDatosUseCaseInputDTO(USUARIO_ID))

		expect(salida.habitos).toHaveLength(2)
		expect(salida.habitos.map(habito => habito.estado)).toContain(EstadoHabito.ARCHIVADO)
		expect(salida.habitos[1].archivadoEn).toBe("2026-08-15T10:00:00.000Z")
	})

	// Los habitos anteriores a la frecuencia no traen el campo. En el archivo
	// tienen que salir como diarios, que es lo que eran, y no como un hueco.
	it("normaliza la frecuencia de los habitos que no la traen", async () => {
		const { casoUso } = armarCasoUso()

		const salida = await casoUso.execute(new ExportarDatosUseCaseInputDTO(USUARIO_ID))

		expect(salida.habitos[0].frecuencia).toEqual({
			modo : ModoFrecuencia.DIARIO,
			diasSemana : [],
			vecesPorSemana : 0
		})
	})

	it("pasa las marcas y los emblemas tal cual", async () => {
		const dias = [
			{ habitoId : HABITO_ID.toHexString(), fecha : "2026-09-01", cumplido : true, marcadoEn : "2026-09-01T20:00:00.000Z" }
		]
		const emblemas = [
			{ codigo : "racha3", habitoId : HABITO_ID, obtenidoEn : new Date("2026-09-03T20:00:00.000Z") }
		]

		const { casoUso } = armarCasoUso({ dias, emblemas })

		const salida = await casoUso.execute(new ExportarDatosUseCaseInputDTO(USUARIO_ID))

		expect(salida.dias).toEqual(dias)
		expect(salida.emblemas).toEqual([
			{
				codigo : "racha3",
				habitoId : HABITO_ID.toHexString(),
				obtenidoEn : "2026-09-03T20:00:00.000Z"
			}
		])
	})
})
