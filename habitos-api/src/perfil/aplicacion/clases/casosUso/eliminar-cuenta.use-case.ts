import { CustomAppEx } from "@/shared/aplicacion/clases/excepciones/custom.app.ex"
import { IMongoRepositorio } from "@/shared/infraestructura/interfaces/mongo/mongo-repositorio.interface"
import { EliminarCuentaUseCaseInputDTO } from "@/src/perfil/aplicacion/clases/dtos/casosUso/eliminarCuenta/eliminar-cuenta.use-case.input.dto"
import { EliminarCuentaUseCaseOutputDTO } from "@/src/perfil/aplicacion/clases/dtos/casosUso/eliminarCuenta/eliminar-cuenta.use-case.output.dto"
import { PerfilAppEx } from "@/src/perfil/aplicacion/clases/excepciones/perfil.app.ex"
import { IEliminarCuentaUseCase } from "@/src/perfil/aplicacion/interfaces/casosUso/eliminar-cuenta.use-case.interface"
import { CuentaEliminarResumen } from "@/src/perfil/infraestructura/clases/repositorios/cuenta-eliminar.repository"
import { Inject } from "@nestjs/common"

// Borrado definitivo, sin papelera ni periodo de gracia. Las tiendas exigen
// que el usuario pueda eliminar su cuenta, y media eliminacion no cuenta.
export class EliminarCuentaUseCase implements IEliminarCuentaUseCase{
	constructor(
		@Inject("ICuentaEliminarRepository")
			private cuentaEliminarRepository : IMongoRepositorio<string, CuentaEliminarResumen>
	){}

	async execute(
		input : EliminarCuentaUseCaseInputDTO
	) : Promise<EliminarCuentaUseCaseOutputDTO>{
		try{
			const resumen = await this.cuentaEliminarRepository.Execute(input.usuarioId)

			if(!resumen.usuarioBorrado){
				throw new PerfilAppEx("Esa cuenta ya no existe")
			}

			// Queda en el log del servidor, no en la respuesta: sirve para
			// responder a una reclamacion sin exponer el detalle al cliente.
			console.log("Cuenta eliminada: ", JSON.stringify(resumen))

			return new EliminarCuentaUseCaseOutputDTO(true)
		}catch(error){
			console.error("EliminarCuentaUseCase: ", error)

			if(error instanceof CustomAppEx){ throw error }

			throw new PerfilAppEx("No se pudo eliminar la cuenta")
		}
	}
}
