import { EnviarToqueUseCase } from "@/src/amigos/aplicacion/clases/casosUso/enviar-toque.use-case"
import { ListarToquesUseCase } from "@/src/amigos/aplicacion/clases/casosUso/listar-toques.use-case"
import { EnviarToqueUseCaseInputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/enviarToque/enviar-toque.use-case.input.dto"
import { ListarToquesUseCaseInputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/listarToques/listar-toques.use-case.input.dto"
import { AmigosAppEx } from "@/src/amigos/aplicacion/clases/excepciones/amigos.app.ex"
import { EstadoAmistad } from "@/src/amigos/dominio/enums/amistad.enums"
import { TipoToque } from "@/src/amigos/dominio/enums/toque.enums"
import { ObjectId } from "mongodb"

const YO = "6650000000000000000000a1"
const AMIGO = "6650000000000000000000b2"
const AMISTAD = "6650000000000000000000c3"

const amistadAceptada = {
	_id : new ObjectId(AMISTAD),
	par : `${YO}|${AMIGO}`,
	participantes : [ new ObjectId(YO), new ObjectId(AMIGO) ],
	solicitanteId : new ObjectId(YO),
	destinatarioId : new ObjectId(AMIGO),
	estado : EstadoAmistad.ACEPTADA,
	creadaEn : new Date("2026-09-01T10:00:00.000Z"),
	resueltaEn : new Date("2026-09-02T10:00:00.000Z")
}

const armarEnviar = (opciones : { amistad? : unknown, creado? : unknown } = {}) => {
	const amistad = "amistad" in opciones ? opciones.amistad : amistadAceptada

	const amistadPropiaQuery = { obtener : jest.fn().mockResolvedValue(amistad) }
	const perfilesPublicosQuery = {
		obtener : jest.fn().mockResolvedValue([
			{ usuarioId : AMIGO, nombre : "Ana", fotoUrl : "" }
		])
	}
	const toqueCrearRepository = {
		Execute : jest.fn().mockResolvedValue(
			"creado" in opciones ? opciones.creado : { _id : new ObjectId() }
		)
	}

	return {
		casoUso : new EnviarToqueUseCase(
			amistadPropiaQuery as never,
			perfilesPublicosQuery as never,
			toqueCrearRepository as never
		),
		amistadPropiaQuery,
		toqueCrearRepository
	}
}

describe("EnviarToqueUseCase", () => {
	it("envia el toque a la otra persona de la amistad", async () => {
		const { casoUso, toqueCrearRepository } = armarEnviar()

		const salida = await casoUso.execute(
			new EnviarToqueUseCaseInputDTO(YO, AMISTAD, TipoToque.ANIMO)
		)

		expect(salida.enviado).toBe(true)
		expect(salida.nombre).toBe("Ana")
		expect(toqueCrearRepository.Execute).toHaveBeenCalledWith(
			expect.objectContaining({ deUsuarioId : YO, paraUsuarioId : AMIGO })
		)
	})

	// El destinatario sale de la amistad, nunca del cuerpo de la peticion: si
	// viniera del cliente se podria tocar a cualquiera poniendo su id.
	it("saca el destinatario de la amistad aunque yo sea el destinatario", async () => {
		const alReves = {
			...amistadAceptada,
			solicitanteId : new ObjectId(AMIGO),
			destinatarioId : new ObjectId(YO)
		}
		const { casoUso, toqueCrearRepository } = armarEnviar({ amistad : alReves })

		await casoUso.execute(new EnviarToqueUseCaseInputDTO(YO, AMISTAD, TipoToque.ANIMO))

		expect(toqueCrearRepository.Execute).toHaveBeenCalledWith(
			expect.objectContaining({ deUsuarioId : YO, paraUsuarioId : AMIGO })
		)
	})

	// La consulta filtra por participante y por estado aceptada: una amistad
	// ajena, inexistente o solo pendiente devuelve null y aqui se corta.
	it("rechaza una amistad que no es suya o no esta aceptada", async () => {
		const { casoUso, toqueCrearRepository } = armarEnviar({ amistad : null })

		await expect(
			casoUso.execute(new EnviarToqueUseCaseInputDTO(YO, AMISTAD, TipoToque.ANIMO))
		).rejects.toBeInstanceOf(AmigosAppEx)

		expect(toqueCrearRepository.Execute).not.toHaveBeenCalled()
	})

	it("pide permiso con el id de quien envia, no con el de la amistad a secas", async () => {
		const { casoUso, amistadPropiaQuery } = armarEnviar()

		await casoUso.execute(new EnviarToqueUseCaseInputDTO(YO, AMISTAD, TipoToque.ANIMO))

		expect(amistadPropiaQuery.obtener).toHaveBeenCalledWith({
			amistadId : AMISTAD,
			usuarioId : YO
		})
	})

	// El indice unico devuelve null en el segundo del dia. No es un error: es
	// la regla de uno por dia aplicandose en la base.
	it("el segundo toque del dia responde enviado false, sin reventar", async () => {
		const { casoUso } = armarEnviar({ creado : null })

		const salida = await casoUso.execute(
			new EnviarToqueUseCaseInputDTO(YO, AMISTAD, TipoToque.ANIMO)
		)

		expect(salida.enviado).toBe(false)
		expect(salida.nombre).toBe("Ana")
	})
})

describe("ListarToquesUseCase", () => {
	const armarListar = (documentos : unknown[]) => {
		const toquesRecibidosQuery = { obtener : jest.fn().mockResolvedValue(documentos) }
		const perfilesPublicosQuery = {
			obtener : jest.fn().mockResolvedValue([
				{ usuarioId : AMIGO, nombre : "Ana", fotoUrl : "foto" }
			])
		}
		const toquesMarcarVistosRepository = { Execute : jest.fn().mockResolvedValue(1) }

		return {
			casoUso : new ListarToquesUseCase(
				toquesRecibidosQuery as never,
				perfilesPublicosQuery as never,
				toquesMarcarVistosRepository as never
			),
			perfilesPublicosQuery,
			toquesMarcarVistosRepository
		}
	}

	const unToque = {
		_id : new ObjectId("6650000000000000000000d4"),
		deUsuarioId : new ObjectId(AMIGO),
		paraUsuarioId : new ObjectId(YO),
		tipo : TipoToque.ANIMO,
		dia : "2026-09-07",
		creadoEn : new Date("2026-09-07T10:00:00.000Z"),
		vistoEn : null
	}

	it("adjunta el nombre y la foto de quien lo envio", async () => {
		const { casoUso } = armarListar([ unToque ])

		const salida = await casoUso.execute(new ListarToquesUseCaseInputDTO(YO))

		expect(salida.toques).toHaveLength(1)
		expect(salida.toques[0].nombre).toBe("Ana")
		expect(salida.toques[0].fotoUrl).toBe("foto")
		expect(salida.toques[0].visto).toBe(false)
	})

	it("marca como vistos despues de armar la respuesta", async () => {
		const { casoUso, toquesMarcarVistosRepository } = armarListar([ unToque ])

		const salida = await casoUso.execute(new ListarToquesUseCaseInputDTO(YO))

		// Lo devuelto dice que estaba sin ver; el marcado ocurre despues.
		expect(salida.toques[0].visto).toBe(false)
		expect(toquesMarcarVistosRepository.Execute).toHaveBeenCalledWith(YO)
	})

	it("sin toques no consulta perfiles ni marca nada", async () => {
		const { casoUso, perfilesPublicosQuery, toquesMarcarVistosRepository } = armarListar([])

		const salida = await casoUso.execute(new ListarToquesUseCaseInputDTO(YO))

		expect(salida.toques).toEqual([])
		expect(perfilesPublicosQuery.obtener).not.toHaveBeenCalled()
		expect(toquesMarcarVistosRepository.Execute).not.toHaveBeenCalled()
	})

	it("no repite la consulta de perfil por cada toque del mismo amigo", async () => {
		const { casoUso, perfilesPublicosQuery } = armarListar([
			unToque,
			{ ...unToque, _id : new ObjectId("6650000000000000000000d5") }
		])

		await casoUso.execute(new ListarToquesUseCaseInputDTO(YO))

		expect(perfilesPublicosQuery.obtener).toHaveBeenCalledTimes(1)
		expect(perfilesPublicosQuery.obtener).toHaveBeenCalledWith([ AMIGO ])
	})
})
