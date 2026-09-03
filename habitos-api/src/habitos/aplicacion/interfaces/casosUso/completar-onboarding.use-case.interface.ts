import { IUseCase } from "@/shared/aplicacion/interfaces/use-case.interface"
import { CompletarOnboardingUseCaseInputDTO } from "@/src/habitos/aplicacion/clases/dtos/casosUso/completarOnboarding/completar-onboarding.use-case.input.dto"
import { CompletarOnboardingUseCaseOutputDTO } from "@/src/habitos/aplicacion/clases/dtos/casosUso/completarOnboarding/completar-onboarding.use-case.output.dto"

export interface ICompletarOnboardingUseCase extends IUseCase<
	CompletarOnboardingUseCaseInputDTO,
	CompletarOnboardingUseCaseOutputDTO
>{}
