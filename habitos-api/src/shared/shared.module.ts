import { ConsoleLogger } from "@/shared/infraestructura/clases/loggers/console-logger"
import { Module } from "@nestjs/common"

@Module({
	providers : [
		// servicios
		{ provide : "ILogger", useClass : ConsoleLogger },
	],

	exports : [
		"ILogger"
	]
})
export class SharedModule{}
