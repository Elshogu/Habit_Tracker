import { IUseCase } from "@/shared/aplicacion/interfaces/use-case.interface"
import { EstadoCierreMesUseCaseOutputDTO } from "@/src/cierreMes/aplicacion/clases/dtos/casosUso/estadoCierreMes/estado-cierre-mes.use-case.output.dto"

export interface IEstadoCierreMesUseCase extends IUseCase<string, EstadoCierreMesUseCaseOutputDTO>{}
