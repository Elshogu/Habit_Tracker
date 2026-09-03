import type { INestApplication } from "@nestjs/common"
import { Test } from "@nestjs/testing"
import { MongoMemoryServer } from "mongodb-memory-server"
// import-equals y no default import: el tsconfig del proyecto no activa
// esModuleInterop, asi que el default de un modulo CommonJS llega undefined.
// eslint-disable-next-line @typescript-eslint/no-require-imports
import request = require("supertest")

const PREFIJO = "/caracol/api/v1"

jest.setTimeout(120000)

/**
 * Recorrido completo contra una base real en memoria.
 *
 * Levanta la aplicacion tal cual arranca en produccion (guard global, pipes,
 * indices de Mongo incluidos) con AUTH_PROVEEDOR=demo, que evita depender de
 * Google. Lo que se prueba aqui es el cableado entre capas y las reglas que no
 * se ven en las pruebas unitarias: aislamiento entre usuarios, idempotencia y
 * rotacion de refresh token.
*/
describe("Caracol API (e2e)", () => {
	let mongo : MongoMemoryServer
	let app : INestApplication
	let servidor : any

	let tokenA : string
	let refreshA : string
	let habitoObligatorioA : string

	const hoy = new Date().toISOString().slice(0, 10)

	const habito = (nombre : string) => ({ nombre, icono : "agua", color : "ambar" })

	beforeAll(async () => {
		mongo = await MongoMemoryServer.create()

		// Las variables se fijan antes de importar la aplicacion: app-config las
		// lee una sola vez, al cargarse el modulo.
		process.env.APP_ENV = "dev"
		process.env.MONGO_URI = mongo.getUri()
		process.env.MONGO_DATABASE = "caracol_test"
		process.env.AUTH_PROVEEDOR = "demo"
		process.env.AUTH_JWT_SECRET = "secreto-de-pruebas-con-mas-de-32-caracteres-abcdef"

		const { AppModule } = await import("@/src/app.module")
		const { InicializarConfiguracionGeneral } = await import(
			"@/shared/infraestructura/config/nest-js-gral-config"
		)

		const moduloDePrueba = await Test.createTestingModule({
			imports : [ AppModule ]
		}).compile()

		app = moduloDePrueba.createNestApplication()

		InicializarConfiguracionGeneral(app as never)

		await app.init()

		servidor = app.getHttpServer()
	})

	afterAll(async () => {
		await app?.close()
		await mongo?.stop()
	})

	it("inicia sesion y pide onboarding la primera vez", async () => {
		const respuesta = await request(servidor)
			.post(`${PREFIJO}/auth/google`)
			.send({ idToken : "usuarioA", dispositivo : "jest" })
			.expect(201)

		expect(respuesta.body.accessToken).toBeTruthy()
		expect(respuesta.body.requiereOnboarding).toBe(true)

		tokenA = respuesta.body.accessToken
		refreshA = respuesta.body.refreshToken
	})

	it("rechaza las rutas protegidas sin token", async () => {
		await request(servidor).get(`${PREFIJO}/habitos`).expect(401)
	})

	it("guarda el onboarding con dos obligatorios y un opcional", async () => {
		const respuesta = await request(servidor)
			.post(`${PREFIJO}/habitos/onboarding`)
			.set("Authorization", `Bearer ${tokenA}`)
			.send({
				obligatorios : [ habito("Agua"), habito("Leer") ],
				opcionales : [ habito("Gym") ]
			})
			.expect(201)

		expect(respuesta.body).toHaveLength(3)

		const obligatorios = respuesta.body.filter(
			(item : { tipo : string }) => item.tipo === "obligatorio"
		)

		expect(obligatorios).toHaveLength(2)

		habitoObligatorioA = obligatorios[0].id
	})

	it("no deja repetir el onboarding", async () => {
		const respuesta = await request(servidor)
			.post(`${PREFIJO}/habitos/onboarding`)
			.set("Authorization", `Bearer ${tokenA}`)
			.send({
				obligatorios : [ habito("Otro"), habito("Mas") ],
				opcionales : []
			})

		expect(respuesta.body.message).toContain("onboarding")
	})

	it("marca un dia y devuelve la racha calculada en el servidor", async () => {
		const respuesta = await request(servidor)
			.put(`${PREFIJO}/registros`)
			.set("Authorization", `Bearer ${tokenA}`)
			.send({ habitoId : habitoObligatorioA, fecha : hoy, cumplido : true })
			.expect(200)

		expect(respuesta.body.cumplido).toBe(true)
		expect(respuesta.body.rachaActual).toBe(1)
	})

	it("marcar dos veces el mismo dia no duplica el registro", async () => {
		await request(servidor)
			.put(`${PREFIJO}/registros`)
			.set("Authorization", `Bearer ${tokenA}`)
			.send({ habitoId : habitoObligatorioA, fecha : hoy, cumplido : true })
			.expect(200)

		const mes = await request(servidor)
			.get(`${PREFIJO}/registros/mes`)
			.query({ habitoId : habitoObligatorioA, mes : hoy.slice(0, 7) })
			.set("Authorization", `Bearer ${tokenA}`)
			.expect(200)

		expect(mes.body.dias).toHaveLength(1)
		expect(mes.body.rachaActual).toBe(1)
	})

	it("cambia el dia a rojo sin crear un registro nuevo", async () => {
		await request(servidor)
			.put(`${PREFIJO}/registros`)
			.set("Authorization", `Bearer ${tokenA}`)
			.send({ habitoId : habitoObligatorioA, fecha : hoy, cumplido : false })
			.expect(200)

		const mes = await request(servidor)
			.get(`${PREFIJO}/registros/mes`)
			.query({ habitoId : habitoObligatorioA, mes : hoy.slice(0, 7) })
			.set("Authorization", `Bearer ${tokenA}`)
			.expect(200)

		expect(mes.body.dias).toHaveLength(1)
		expect(mes.body.dias[0].cumplido).toBe(false)
		expect(mes.body.rachaActual).toBe(0)
	})

	it("rechaza marcar un dia futuro", async () => {
		const respuesta = await request(servidor)
			.put(`${PREFIJO}/registros`)
			.set("Authorization", `Bearer ${tokenA}`)
			.send({ habitoId : habitoObligatorioA, fecha : "2099-01-01", cumplido : true })

		expect(respuesta.body.message).toContain("futuros")
	})

	it("un usuario no puede marcar el habito de otro", async () => {
		const otro = await request(servidor)
			.post(`${PREFIJO}/auth/google`)
			.send({ idToken : "usuarioB", dispositivo : "jest" })
			.expect(201)

		const respuesta = await request(servidor)
			.put(`${PREFIJO}/registros`)
			.set("Authorization", `Bearer ${otro.body.accessToken}`)
			.send({ habitoId : habitoObligatorioA, fecha : hoy, cumplido : true })

		expect(respuesta.body.message).toContain("no existe")
	})

	it("no deja archivar un obligatorio del mes en curso", async () => {
		const respuesta = await request(servidor)
			.post(`${PREFIJO}/habitos/${habitoObligatorioA}/archivar`)
			.set("Authorization", `Bearer ${tokenA}`)

		expect(respuesta.body.message).toContain("obligatorio")
	})

	it("devuelve el perfil del usuario autenticado", async () => {
		const respuesta = await request(servidor)
			.get(`${PREFIJO}/perfil`)
			.set("Authorization", `Bearer ${tokenA}`)
			.expect(200)

		expect(respuesta.body.correo).toBe("usuarioa@demo.local")
		expect(respuesta.body.requiereOnboarding).toBe(false)
	})

	it("rota el refresh token y revoca la sesion si se reusa el viejo", async () => {
		const rotado = await request(servidor)
			.post(`${PREFIJO}/auth/refresh`)
			.send({ refreshToken : refreshA, dispositivo : "jest" })
			.expect(201)

		expect(rotado.body.refreshToken).not.toBe(refreshA)

		const reuso = await request(servidor)
			.post(`${PREFIJO}/auth/refresh`)
			.send({ refreshToken : refreshA, dispositivo : "jest" })

		expect(reuso.body.message).toBeTruthy()

		// La sesion entera quedo revocada: el token recien rotado tampoco sirve.
		const despues = await request(servidor)
			.post(`${PREFIJO}/auth/refresh`)
			.send({ refreshToken : rotado.body.refreshToken, dispositivo : "jest" })

		expect(despues.body.message).toBeTruthy()
	})
})
