import { IQuery } from "@/shared/aplicacion/interfaces/query.interface"
import { ToqueDocumento } from "@/shared/infraestructura/clases/dtos/documentos/toque.documento"
import { IMongoRepositorio } from "@/shared/infraestructura/interfaces/mongo/mongo-repositorio.interface"
import { ListarToquesUseCaseInputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/listarToques/listar-toques.use-case.input.dto"
import { ListarToquesUseCaseOutputDTO } from "@/src/amigos/aplicacion/clases/dtos/casosUso/listarToques/listar-toques.use-case.output.dto"
import { ToqueDTO } from "@/src/amigos/aplicacion/clases/dtos/toque.dto"
import { AmigosAppEx } from "@/src/amigos/aplicacion/clases/excepciones/amigos.app.ex"
import { IListarToquesUseCase } from "@/src/amigos/aplicacion/interfaces/casosUso/listar-toques.use-case.interface"
import { PerfilPublico } from "@/src/amigos/infraestructura/clases/consultas/perfiles-publicos.query"
import { Inject } from "@nestjs/common"

// Leer la lista los marca como vistos: abrirla ES enterarse, y dejar un botón
// de "marcar leído" para algo que ya estás mirando sobra.
export class ListarToquesUseCase implements IListarToquesUseCase{
	constructor(
		@Inject("IToquesRecibidosQuery")
			private toquesRecibidosQuery : IQuery<string, ToqueDocumento[]>,
		@Inject("IPerfilesPublicosQuery")
			private perfilesPublicosQuery : IQuery<readonly string[], PerfilPublico[]>,
		@Inject("IToquesMarcarVistosRepository")
			private toquesMarcarVistosRepository : IMongoRepositorio<string, number>
	){}

	async execute(
		input : ListarToquesUseCaseInputDTO
	) : Promise<ListarToquesUseCaseOutputDTO>{
		try{
			const documentos = await this.toquesRecibidosQuery.obtener(input.usuarioId)

			if(documentos.length === 0){
				return new ListarToquesUseCaseOutputDTO([])
			}

			const remitentes = [ ...new Set(
				documentos.map(documento => documento.deUsuarioId.toHexString())
			) ]

			// PerfilesPublicos es la barrera de siempre: nombre y foto, nunca el
			// correo.
			const perfiles = await this.perfilesPublicosQuery.obtener(remitentes)
			const porId = new Map(perfiles.map(perfil => [ perfil.usuarioId, perfil ]))

			const toques = documentos.map(documento => {
				const deUsuarioId = documento.deUsuarioId.toHexString()
				const perfil = porId.get(deUsuarioId)

				return new ToqueDTO(
					documento._id.toHexString(),
					deUsuarioId,
					perfil?.nombre ?? "Alguien",
					perfil?.fotoUrl ?? "",
					documento.tipo,
					documento.creadoEn.toISOString(),
					documento.vistoEn !== null
				)
			})

			// Después de armar la respuesta: así lo que se devuelve refleja
			// cuáles estaban sin ver al abrir, y el globo baja a cero en la
			// siguiente consulta.
			await this.toquesMarcarVistosRepository.Execute(input.usuarioId)

			return new ListarToquesUseCaseOutputDTO(toques)
		}catch(error){
			console.error("ListarToquesUseCase: ", error)

			if(error instanceof AmigosAppEx){ throw error }

			throw new AmigosAppEx()
		}
	}
}
