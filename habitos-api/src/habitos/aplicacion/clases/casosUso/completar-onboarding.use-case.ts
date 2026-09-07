import { CustomAppEx } from "@/shared/aplicacion/clases/excepciones/custom.app.ex"
import { IQuery } from "@/shared/aplicacion/interfaces/query.interface"
import { CustomDomainEx } from "@/shared/dominio/clases/excepciones/custom.domain.ex"
import { FechaHabito } from "@/shared/dominio/clases/fecha-habito"
import { IMongoRepositorio } from "@/shared/infraestructura/interfaces/mongo/mongo-repositorio.interface"
import {
	CompletarOnboardingUseCaseInputDTO,
	HabitoElegido
} from "@/src/habitos/aplicacion/clases/dtos/casosUso/completarOnboarding/completar-onboarding.use-case.input.dto"
import { CompletarOnboardingUseCaseOutputDTO } from "@/src/habitos/aplicacion/clases/dtos/casosUso/completarOnboarding/completar-onboarding.use-case.output.dto"
import { HabitoDTO } from "@/src/habitos/aplicacion/clases/dtos/habito.dto"
import { HabitoAppEx } from "@/src/habitos/aplicacion/clases/excepciones/habito.app.ex"
import { ICompletarOnboardingUseCase } from "@/src/habitos/aplicacion/interfaces/casosUso/completar-onboarding.use-case.interface"
import { FrecuenciaHabito } from "@/src/habitos/dominio/clases/frecuencia-habito"
import { HabitoReglas } from "@/src/habitos/dominio/clases/habito-reglas"
import { LIMITE_OPCIONALES } from "@/src/habitos/dominio/constantes/habito.consts"
import { TipoHabito } from "@/src/habitos/dominio/enums/habito.enums"
import { HabitoDocumento } from "@/shared/infraestructura/clases/dtos/documentos/habito.documento"
import {
	HabitoNuevo,
	HabitosInsertarInput
} from "@/src/habitos/infraestructura/clases/repositorios/habitos-insertar.repository"
import { UsuarioMarcarOnboardingInput } from "@/src/perfil/infraestructura/clases/repositorios/usuario-marcar-onboarding.repository"
import { Inject } from "@nestjs/common"

// Todo entra en una sola operación para que no exista el estado a medias de
// "tiene un obligatorio y la app cree que ya terminó".
export class CompletarOnboardingUseCase implements ICompletarOnboardingUseCase{
	constructor(
		@Inject("IHabitosActivosQuery")
			private habitosActivosQuery : IQuery<string, HabitoDocumento[]>,
		@Inject("IHabitosInsertarRepository")
			private habitosInsertarRepository : IMongoRepositorio<HabitosInsertarInput, HabitoDocumento[]>,
		@Inject("IUsuarioMarcarOnboardingRepository")
			private usuarioMarcarOnboardingRepository : IMongoRepositorio<UsuarioMarcarOnboardingInput, void>
	){}

	// Las mismas reglas que crear un hábito desde el perfil: si el onboarding
	// valida menos, se cuela por aquí lo que la otra puerta rechaza.
	private validar(elegidos : readonly HabitoElegido[]) : void{
		elegidos.forEach(habito => {
			HabitoReglas.validarNombre(habito.nombre)
			HabitoReglas.validarIcono(habito.icono)
			HabitoReglas.validarColor(habito.color)
			HabitoReglas.validarRecordatorio(habito.recordatorio ?? null)
			FrecuenciaHabito.validar(FrecuenciaHabito.desdeDocumento(habito.frecuencia))
		})
	}

	// Normaliza para que en la base no queden restos del modo anterior, igual
	// que hace crear-habito.
	private aNuevo(habito : HabitoElegido) : Omit<HabitoNuevo, "tipo" | "mesAsignado">{
		return {
			nombre : habito.nombre,
			icono : habito.icono,
			color : habito.color,
			privado : habito.privado === true,
			recordatorio : habito.recordatorio ?? null,
			frecuencia : FrecuenciaHabito.limpiar(
				FrecuenciaHabito.desdeDocumento(habito.frecuencia)
			)
		}
	}

	async execute(
		input : CompletarOnboardingUseCaseInputDTO
	) : Promise<CompletarOnboardingUseCaseOutputDTO>{
		try{
			HabitoReglas.validarCantidadObligatorios(input.obligatorios.length)

			if(input.opcionales.length > LIMITE_OPCIONALES){
				throw new CustomDomainEx(
					`Como máximo puedes agregar ${LIMITE_OPCIONALES} hábitos opcionales`
				)
			}

			this.validar(input.obligatorios)
			this.validar(input.opcionales)

			const yaTiene = await this.habitosActivosQuery.obtener(input.usuarioId)

			if(yaTiene.length > 0){
				throw new HabitoAppEx("El onboarding ya se había completado")
			}

			const mesVigente = FechaHabito.mesActualUTC()

			const obligatorios : HabitoNuevo[] = input.obligatorios.map(habito => ({
				...this.aNuevo(habito),
				tipo : TipoHabito.OBLIGATORIO,
				mesAsignado : mesVigente
			}))

			const opcionales : HabitoNuevo[] = input.opcionales.map(habito => ({
				...this.aNuevo(habito),
				tipo : TipoHabito.OPCIONAL,
				mesAsignado : null
			}))

			const insertados = await this.habitosInsertarRepository.Execute({
				usuarioId : input.usuarioId,
				habitos : [ ...obligatorios, ...opcionales ],
				ordenInicial : 0
			})

			await this.usuarioMarcarOnboardingRepository.Execute({
				usuarioId : input.usuarioId,
				mesObligatoriosVigente : mesVigente
			})

			return new CompletarOnboardingUseCaseOutputDTO(
				insertados.map(documento => HabitoDTO.desdeDocumento(documento)),
				mesVigente
			)
		}catch(error){
			console.error("CompletarOnboardingUseCase: ", error)

			if(error instanceof CustomAppEx){ throw error }
			if(error instanceof CustomDomainEx){ throw new HabitoAppEx(error.message) }

			throw new HabitoAppEx("No se pudo guardar la configuración inicial")
		}
	}
}
