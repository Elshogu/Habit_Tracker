import { IQuery } from "@/shared/aplicacion/interfaces/query.interface"
import { FechaHabito } from "@/shared/dominio/clases/fecha-habito"
import { AmistadDocumento } from "@/shared/infraestructura/clases/dtos/documentos/amistad.documento"
import {
	DetalleAmigoDTO,
	HabitoAmigoDTO
} from "@/src/amigos/aplicacion/clases/dtos/detalle-amigo.dto"
import { ObtenerAmigoUseCaseInputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/obtenerAmigo/obtener-amigo.use-case.input.dto"
import { ObtenerAmigoUseCaseOutputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/obtenerAmigo/obtener-amigo.use-case.output.dto"
import { AmigosAppEx } from "@/src/amigos/aplicacion/clases/excepciones/amigos.app.ex"
import { IObtenerAmigoUseCase } from "@/src/amigos/aplicacion/interfaces/casosUso/obtener-amigo.use-case.interface"
import { AmistadPropiaInput } from "@/src/amigos/infraestructura/clases/consultas/amistad-propia.query"
import {
	FechasPublicasFila,
	FechasPublicasInput
} from "@/src/amigos/infraestructura/clases/consultas/fechas-publicas.query"
import { PerfilPublico } from "@/src/amigos/infraestructura/clases/consultas/perfiles-publicos.query"
import { FRECUENCIA_DIARIA } from "@/src/habitos/dominio/clases/frecuencia-habito"
import { Racha } from "@/src/registros/dominio/clases/racha"
import { RachaFrecuencia } from "@/src/registros/dominio/clases/racha-frecuencia"
import { DIAS_VENTANA_RACHA } from "@/src/registros/dominio/constantes/emblema.consts"
import { Inject } from "@nestjs/common"

// Ficha de un amigo. Todo lo que sale de aquí ya pasó por las dos consultas
// públicas: nombre y foto de PerfilesPublicos, hábitos de FechasPublicas. Ni el
// correo ni las metas privadas tienen camino hasta esta respuesta.
export class ObtenerAmigoUseCase implements IObtenerAmigoUseCase{
	constructor(
		@Inject("IAmistadPropiaQuery")
			private amistadPropiaQuery : IQuery<AmistadPropiaInput, AmistadDocumento | null>,
		@Inject("IPerfilesPublicosQuery")
			private perfilesPublicosQuery : IQuery<readonly string[], PerfilPublico[]>,
		@Inject("IFechasPublicasQuery")
			private fechasPublicasQuery : IQuery<FechasPublicasInput, FechasPublicasFila[]>
	){}

	async execute(
		input : ObtenerAmigoUseCaseInputDTO
	) : Promise<ObtenerAmigoUseCaseOutputDTO>{
		try{
			const amistad = await this.amistadPropiaQuery.obtener({
				amistadId : input.amistadId,
				usuarioId : input.usuarioId
			})

			// Mismo mensaje para "no existe" y para "no es tuya": distinguirlos
			// diría si ese id de amistad existe en algún sitio.
			if(!amistad){ throw new AmigosAppEx("Esa amistad ya no existe") }

			const amigoId = amistad.solicitanteId.toHexString() === input.usuarioId
				? amistad.destinatarioId.toHexString()
				: amistad.solicitanteId.toHexString()

			const hoy = FechaHabito.aDiaUTC()

			const [ perfiles, filas ] = await Promise.all([
				this.perfilesPublicosQuery.obtener([ amigoId ]),
				this.fechasPublicasQuery.obtener({
					usuarioIds : [ amigoId ],
					desde : FechaHabito.restarDias(hoy, DIAS_VENTANA_RACHA)
				})
			])

			const perfil = perfiles.find(cada => cada.usuarioId === amigoId)
			const habitos = filas.map(fila => this.aHabito(fila, hoy))

			habitos.sort((uno, otro) => otro.mejorRacha - uno.mejorRacha)

			const detalle = new DetalleAmigoDTO(
				amistad._id.toHexString(),
				amigoId,
				perfil?.nombre ?? "Alguien",
				perfil?.fotoUrl ?? "",
				(amistad.resueltaEn ?? amistad.creadaEn).toISOString(),
				habitos.reduce((mayor, habito) => Math.max(mayor, habito.mejorRacha), 0),
				habitos.reduce((suma, habito) => suma + habito.diasCumplidos, 0),
				habitos
			)

			return new ObtenerAmigoUseCaseOutputDTO(detalle)
		}catch(error){
			console.error("ObtenerAmigoUseCase: ", error)

			if(error instanceof AmigosAppEx){ throw error }

			throw new AmigosAppEx()
		}
	}

	// Sin día de gracia: el comodín es del dueño del hábito y saber si lo gastó
	// diría más de su mes de lo que un amigo tiene que ver.
	private aHabito(fila : FechasPublicasFila, hoy : string) : HabitoAmigoDTO{
		const cumplidas = new Set(fila.fechas)
		const frecuencia = fila.frecuencia ?? FRECUENCIA_DIARIA

		return new HabitoAmigoDTO(
			fila.habitoId,
			fila.nombre,
			fila.icono,
			fila.color,
			RachaFrecuencia.actual(
				cumplidas,
				Racha.ultimaCumplida(cumplidas) ?? hoy,
				frecuencia
			),
			RachaFrecuencia.mejor(cumplidas, hoy, frecuencia),
			cumplidas.size
		)
	}
}
