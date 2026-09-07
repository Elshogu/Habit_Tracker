import { CustomAppEx } from "@/shared/aplicacion/clases/excepciones/custom.app.ex"
import { IQuery } from "@/shared/aplicacion/interfaces/query.interface"
import { EmblemaDocumento } from "@/shared/infraestructura/clases/dtos/documentos/emblema.documento"
import { HabitoDocumento } from "@/shared/infraestructura/clases/dtos/documentos/habito.documento"
import { UsuarioDocumento } from "@/shared/infraestructura/clases/dtos/documentos/usuario.documento"
import { FrecuenciaHabito } from "@/src/habitos/dominio/clases/frecuencia-habito"
import { ExportarDatosUseCaseInputDTO } from "@/src/perfil/aplicacion/clases/dtos/casosUso/exportarDatos/exportar-datos.use-case.input.dto"
import {
	ExportarDatosUseCaseOutputDTO,
	HabitoExportado
} from "@/src/perfil/aplicacion/clases/dtos/casosUso/exportarDatos/exportar-datos.use-case.output.dto"
import { PerfilAppEx } from "@/src/perfil/aplicacion/clases/excepciones/perfil.app.ex"
import { IExportarDatosUseCase } from "@/src/perfil/aplicacion/interfaces/casosUso/exportar-datos.use-case.interface"
import { RegistroExportado } from "@/src/perfil/infraestructura/clases/consultas/exportacion-registros.query"
import { Inject } from "@nestjs/common"

// El espejo de borrar la cuenta: lo mismo que se llevaría el borrado es lo que
// sale aquí. Nadie deja dos años de hábitos en una app de la que no puede
// sacarlos.
//
// Lo que NO sale, a propósito: las sesiones, que guardan los hashes de refresh
// token, y el googleSub, que es el identificador de la cuenta de Google. Ni uno
// ni otro son datos que el usuario necesite y los dos sirven para suplantar.
export class ExportarDatosUseCase implements IExportarDatosUseCase{
	constructor(
		@Inject("IPerfilQuery")
			private perfilQuery : IQuery<string, UsuarioDocumento | null>,
		@Inject("IExportacionHabitosQuery")
			private exportacionHabitosQuery : IQuery<string, HabitoDocumento[]>,
		@Inject("IExportacionRegistrosQuery")
			private exportacionRegistrosQuery : IQuery<string, RegistroExportado[]>,
		@Inject("IEmblemasUsuarioQuery")
			private emblemasUsuarioQuery : IQuery<string, EmblemaDocumento[]>
	){}

	async execute(
		input : ExportarDatosUseCaseInputDTO
	) : Promise<ExportarDatosUseCaseOutputDTO>{
		try{
			const usuario = await this.perfilQuery.obtener(input.usuarioId)

			if(!usuario){ throw new PerfilAppEx("Esa cuenta ya no existe") }

			// Las cuatro consultas filtran por usuarioId; ninguna recibe nada
			// que venga del cliente salvo ese id, que sale del token.
			const [habitos, dias, emblemas] = await Promise.all([
				this.exportacionHabitosQuery.obtener(input.usuarioId),
				this.exportacionRegistrosQuery.obtener(input.usuarioId),
				this.emblemasUsuarioQuery.obtener(input.usuarioId)
			])

			return new ExportarDatosUseCaseOutputDTO(
				new Date().toISOString(),
				{
					nombre : usuario.nombre,
					correo : usuario.correo,
					creadoEn : usuario.creadoEn.toISOString(),
					mesObligatoriosVigente : usuario.mesObligatoriosVigente
				},
				habitos.map(habito => this.aHabitoExportado(habito)),
				dias,
				emblemas.map(emblema => ({
					codigo : emblema.codigo,
					habitoId : emblema.habitoId.toHexString(),
					obtenidoEn : emblema.obtenidoEn.toISOString()
				}))
			)
		}catch(error){
			console.error("ExportarDatosUseCase: ", error)

			if(error instanceof CustomAppEx){ throw error }

			throw new PerfilAppEx("No se pudieron exportar los datos")
		}
	}

	private aHabitoExportado(habito : HabitoDocumento) : HabitoExportado{
		// Los hábitos anteriores a la frecuencia no traen el campo. Se
		// normaliza igual que en el resto de la API, para que el archivo no
		// mezcle hábitos con frecuencia y hábitos sin ella.
		const frecuencia = FrecuenciaHabito.desdeDocumento(habito.frecuencia)

		return {
			id : habito._id.toHexString(),
			nombre : habito.nombre,
			icono : habito.icono,
			color : habito.color,
			tipo : habito.tipo,
			mesAsignado : habito.mesAsignado,
			estado : habito.estado,
			privado : habito.privado,
			recordatorio : habito.recordatorio,
			frecuencia : {
				modo : frecuencia.modo,
				diasSemana : frecuencia.diasSemana,
				vecesPorSemana : frecuencia.vecesPorSemana
			},
			creadoEn : habito.creadoEn.toISOString(),
			archivadoEn : habito.archivadoEn ? habito.archivadoEn.toISOString() : null
		}
	}
}
