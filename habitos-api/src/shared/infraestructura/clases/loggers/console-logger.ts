import { ILogger } from "@/shared/aplicacion/interfaces/logger.interface"
import { Injectable } from "@nestjs/common"

@Injectable()
export class ConsoleLogger implements ILogger{
	async logInfo(mensaje : string) : Promise<void>{
		console.log("INFO: " + mensaje)
	}

	async logWarn(mensaje : string) : Promise<void>{
		console.log("WARN: " + mensaje)
	}

	async logError(mensaje : string) : Promise<void>{
		console.log("ERROR: " + mensaje)
	}
}
