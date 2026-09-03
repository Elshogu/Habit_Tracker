/**
 * Reporte de estado de la app, sin secretos.
 *
 * Comprueba que el .env este completo y que el telefono vaya a poder alcanzar
 * la API: la causa numero uno de "no carga nada" en Expo Go es haber dejado
 * localhost en EXPO_PUBLIC_CARACOL_API_URL.
 */
const fs = require("fs")
const os = require("os")
const path = require("path")

/** Lector minimo de .env: evita meter dotenv solo para este script. */
const leerEnv = () => {
	const ruta = path.resolve(__dirname, "..", ".env")

	if (!fs.existsSync(ruta)) {
		return undefined
	}

	return fs
		.readFileSync(ruta, "utf8")
		.split("\n")
		.reduce((valores, linea) => {
			const limpia = linea.trim()

			if (limpia.length === 0 || limpia.startsWith("#")) {
				return valores
			}

			const separador = limpia.indexOf("=")

			if (separador === -1) {
				return valores
			}

			valores[limpia.slice(0, separador).trim()] = limpia.slice(separador + 1).trim()

			return valores
		}, {})
}

const ipsLocales = () =>
	Object.values(os.networkInterfaces())
		.flat()
		.filter((red) => red && red.family === "IPv4" && !red.internal)
		.map((red) => red.address)

const probarApi = async (url) => {
	if (!url) {
		console.log("  FALTA alcance                   no hay URL que probar")

		return
	}

	try {
		// /habitos/catalogo esta protegido: un 401 ya prueba que la API contesta.
		const respuesta = await fetch(`${url.replace(/\/+$/, "")}/habitos/catalogo`, {
			signal: AbortSignal.timeout(6000),
		})

		console.log(
			`  ok   alcance                     la API contesta (estado ${respuesta.status})`
		)
	} catch (error) {
		console.log(`  FALLA alcance                   ${error.message}`)
	}
}

const main = async () => {
	const env = leerEnv()

	console.log("\nCaracol app - diagnostico\n")
	console.log(`  node                            ${process.version}`)

	if (!env) {
		console.log("\n  FALTA .env. Copia .env.example a .env y vuelve a correr esto.\n")

		return
	}

	const url = env.EXPO_PUBLIC_CARACOL_API_URL ?? ""
	const clientIds = [
		["web", env.EXPO_PUBLIC_GOOGLE_CLIENT_ID_WEB],
		["android", env.EXPO_PUBLIC_GOOGLE_CLIENT_ID_ANDROID],
		["ios", env.EXPO_PUBLIC_GOOGLE_CLIENT_ID_IOS],
	]

	console.log(`  URL de la API                   ${url || "(sin definir)"}`)

	if (/localhost|127\.0\.0\.1/.test(url)) {
		console.log("  AVISO                           localhost no funciona desde el telefono")
		console.log(`       IPs de esta maquina        ${ipsLocales().join(", ") || "(ninguna)"}`)
	}

	await probarApi(url)
	console.log("")

	console.log("Google (los client IDs son publicos, se pueden compartir)")
	clientIds.forEach(([plataforma, valor]) => {
		console.log(
			`  ${valor ? "ok  " : "FALTA"} ${plataforma.padEnd(10)} ${valor || "sin valor"}`
		)
	})

	console.log("\nEste reporte no contiene secretos: se puede compartir.\n")
}

main().catch((error) => {
	console.error("El diagnostico fallo:", error.message)
	process.exit(1)
})
