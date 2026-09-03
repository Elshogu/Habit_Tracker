/**
 * Reporte de estado SIN secretos, para poder pegarlo en un chat o mandarlo por
 * correo sin filtrar la contrasena de la base ni el secreto del JWT.
 *
 * De cada variable dice si esta definida, cuanto mide y, cuando es util, una
 * version enmascarada. Nunca imprime el valor completo.
 */
require("dotenv/config")

const { MongoClient } = require("mongodb")

const marca = (bien) => (bien ? "ok  " : "FALTA")

const estado = (nombre, valor, minimo = 1) => {
	const definida = typeof valor === "string" && valor.length >= minimo

	console.log(
		`  ${marca(definida)} ${nombre.padEnd(28)} ${
			definida ? `definida (${valor.length} caracteres)` : "sin valor"
		}`
	)

	return definida
}

/** mongodb+srv://usuario:clave@cluster0.abc.mongodb.net/... -> host solamente. */
const uriEnmascarada = (uri) => {
	if (!uri) { return "sin valor" }

	try {
		const analizada = new URL(uri)

		return `${analizada.protocol}//***:***@${analizada.host}`
	} catch {
		return "no parece una URI valida"
	}
}

const probarMongo = async (uri, base) => {
	if (!uri) {
		console.log("  FALTA conexion                 no hay MONGO_URI que probar")

		return
	}

	const cliente = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 })

	try {
		await cliente.connect()

		const colecciones = await cliente.db(base).listCollections().toArray()

		console.log(`  ok   conexion                   responde; ${colecciones.length} colecciones`)
		console.log(
			`       colecciones                ${
				colecciones.map((coleccion) => coleccion.name).join(", ") || "(base vacia todavia)"
			}`
		)
	} catch (error) {
		console.log(`  FALLA conexion                  ${error.message}`)
	} finally {
		await cliente.close().catch(() => undefined)
	}
}

const main = async () => {
	const uri = process.env.MONGO_URI ?? ""
	const base = process.env.MONGO_DATABASE ?? "caracol"
	const proveedor = process.env.AUTH_PROVEEDOR ?? "(sin definir)"
	const clientIds = (process.env.GOOGLE_CLIENT_IDS ?? "")
		.split(",")
		.map((valor) => valor.trim())
		.filter((valor) => valor.length > 0)

	console.log("\nCaracol API - diagnostico\n")
	console.log(`  node                            ${process.version}`)
	console.log(`  APP_ENV                         ${process.env.APP_ENV ?? "(sin definir)"}`)
	console.log(`  APP_PORT                        ${process.env.APP_PORT ?? "(sin definir)"}`)
	console.log("")

	console.log("MongoDB")
	console.log(`  ${marca(uri.length > 0)} MONGO_URI                    ${uriEnmascarada(uri)}`)
	console.log(`       MONGO_DATABASE             ${base}`)
	await probarMongo(uri, base)
	console.log("")

	console.log("Autenticacion")
	console.log(`       AUTH_PROVEEDOR             ${proveedor}`)
	estado("AUTH_JWT_SECRET", process.env.AUTH_JWT_SECRET, 32)
	console.log(
		`  ${marca(proveedor === "demo" || clientIds.length > 0)} GOOGLE_CLIENT_IDS            ${
			clientIds.length
		} client ID(s)`
	)

	// Los client IDs de OAuth son publicos por diseno (viajan dentro de la app),
	// asi que se pueden imprimir enteros sin riesgo.
	clientIds.forEach((clientId) => console.log(`       - ${clientId}`))

	if (proveedor === "demo") {
		console.log("       nota                       en modo demo no hacen falta client IDs")
	}

	console.log("\nEste reporte no contiene contrasenas ni secretos: se puede compartir.\n")
}

main().catch((error) => {
	console.error("El diagnostico fallo:", error.message)
	process.exit(1)
})
