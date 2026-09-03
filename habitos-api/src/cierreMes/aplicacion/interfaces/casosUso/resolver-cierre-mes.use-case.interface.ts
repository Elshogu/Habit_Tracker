import { IUseCase } from "@/shared/aplicacion/interfaces/use-case.interface"
import { ResolverCierreMesUseCaseInputDTO } from "@/src/cierreMes/aplicacion/clases/dtos/casosUso/resolverCierreMes/resolver-cierre-mes.use-case.input.dto"
import { ResolverCierreMesUseCaseOutputDTO } from "@/src/cierreMes/aplicacion/clases/dtos/casosUso/resolverCierreMes/resolver-cierre-mes.use-case.output.dto"

export interface IResolverCierreMesUseCase extends IUseCase<
	ResolverCierreMesUseCaseInputDTO,
	ResolverCierreMesUseCaseOutputDTO
>{}
