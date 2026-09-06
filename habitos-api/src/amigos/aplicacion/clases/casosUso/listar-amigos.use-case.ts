import { IQuery } from "@/shared/aplicacion/interfaces/query.interface"
import { FechaHabito } from "@/shared/dominio/clases/fecha-habito"
import { AmistadDocumento } from "@/shared/infraestructura/clases/dtos/documentos/amistad.documento"
import { AmigoDTO } from "@/src/amigos/aplicacion/clases/dtos/amigo.dto"
import { ListarAmigosUseCaseInputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/listarAmigos/listar-amigos.use-case.input.dto"
import { ListarAmigosUseCaseOutputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/listarAmigos/listar-amigos.use-case.output.dto"
import { SolicitudDTO } from "@/src/amigos/aplicacion/clases/dtos/solicitud.dto"
import { AmigosAppEx } from "@/src/amigos/aplicacion/clases/excepciones/amigos.app.ex"
import { IListarAmigosUseCase } from "@/src/amigos/aplicacion/interfaces/casosUso/listar-amigos.use-case.interface"
import { EstadoAmistad } from "@/src/amigos/dominio/enums/amistad.enums"
import { AmistadesUsuarioInput } from "@/src/amigos/infraestructura/clases/consultas/amistades-usuario.query"
import {
	FechasPublicasFila,
	FechasPublicasInput
} from "@/src/amigos/infraestructura/clases/consultas/fechas-publicas.query"
import { PerfilPublico } from "@/src/amigos/infraestructura/clases/consultas/perfiles-publicos.query"
import { DIAS_VENTANA_RACHA } from "@/src/registros/dominio/constantes/emblema.consts"
import { Racha } from "@/src/registros/dominio/clases/racha"
import { Inject } from "@nestjs/common"

export class ListarAmigosUseCase implements IListarAmigosUseCase{
	constructor(
		@Inject("IAmistadesUsuarioQuery")
			private amistadesUsuarioQuery : IQuery<AmistadesUsuarioInput, AmistadDocumento[]>,
		@Inject("IPerfilesPublicosQuery")
			private perfilesPublicosQuery : IQuery<readonly string[], PerfilPublico[]>,
		@Inject("IFechasPublicasQuery")
			private fechasPublicasQuery : IQuery<FechasPublicasInput, FechasPublicasFila[]>
	){}

	async execute(
		input : ListarAmigosUseCaseInputDTO
	) : Promise<ListarAmigosUseCaseOutputDTO>{
		try{
			const [aceptadas, pendientes] = await Promise.all([
				this.amistadesUsuarioQuery.obtener({
					usuarioId : input.usuarioId,
					estado : EstadoAmistad.ACEPTADA
				}),
				this.amistadesUsuarioQuery.obtener({
					usuarioId : input.usuarioId,
					estado : EstadoAmistad.PENDIENTE
				})
			])

			// Sólo las que llegaron: las que yo mandé no se le muestran a nadie
			// hasta que el otro responda.
			const recibidas = pendientes.filter(
				amistad => amistad.destinatarioId.toHexString() === input.usuarioId
			)

			const idsAmigos = aceptadas.map(amistad => this.otro(amistad, input.usuarioId))
			const idsSolicitantes = recibidas.map(amistad => amistad.solicitanteId.toHexString())

			const perfiles = await this.perfilesPublicosQuery.obtener([
				...idsAmigos,
				...idsSolicitantes
			])

			const porId = new Map(perfiles.map(perfil => [ perfil.usuarioId, perfil ]))
			const rachas = await this.mejoresRachas(idsAmigos)

			const amigos = aceptadas.map(amistad => {
				const amigoId = this.otro(amistad, input.usuarioId)
				const perfil = porId.get(amigoId)
				const resumen = rachas.get(amigoId)

				return new AmigoDTO(
					amistad._id.toHexString(),
					amigoId,
					perfil?.nombre ?? "Alguien",
					perfil?.fotoUrl ?? "",
					resumen?.mejorRacha ?? 0,
					resumen?.habitos ?? 0,
					(amistad.resueltaEn ?? amistad.creadaEn).toISOString()
				)
			})

			const solicitudes = recibidas.map(amistad => {
				const solicitanteId = amistad.solicitanteId.toHexString()
				const perfil = porId.get(solicitanteId)

				return new SolicitudDTO(
					amistad._id.toHexString(),
					solicitanteId,
					perfil?.nombre ?? "Alguien",
					perfil?.fotoUrl ?? "",
					amistad.creadaEn.toISOString()
				)
			})

			amigos.sort((uno, otro) => otro.mejorRacha - uno.mejorRacha)

			return new ListarAmigosUseCaseOutputDTO(amigos, solicitudes)
		}catch(error){
			console.error("ListarAmigosUseCase: ", error)

			if(error instanceof AmigosAppEx){ throw error }

			throw new AmigosAppEx()
		}
	}

	private otro(amistad : AmistadDocumento, usuarioId : string) : string{
		return amistad.solicitanteId.toHexString() === usuarioId
			? amistad.destinatarioId.toHexString()
			: amistad.solicitanteId.toHexString()
	}

	// La racha se recalcula aquí y no se lee de ningún contador: los hábitos
	// privados quedan fuera desde la consulta, así que lo que sale no puede
	// delatar una meta anónima.
	private async mejoresRachas(
		usuarioIds : readonly string[]
	) : Promise<Map<string, { mejorRacha : number; habitos : number }>>{
		const resumen = new Map<string, { mejorRacha : number; habitos : number }>()

		if(usuarioIds.length === 0){ return resumen }

		const filas = await this.fechasPublicasQuery.obtener({
			usuarioIds,
			desde : FechaHabito.restarDias(FechaHabito.aDiaUTC(), DIAS_VENTANA_RACHA)
		})

		for(const fila of filas){
			const previo = resumen.get(fila.usuarioId) ?? { mejorRacha : 0, habitos : 0 }
			const mejor = Racha.mejor(new Set(fila.fechas), true)

			resumen.set(fila.usuarioId, {
				mejorRacha : Math.max(previo.mejorRacha, mejor),
				habitos : previo.habitos + 1
			})
		}

		return resumen
	}
}
