export interface ILogger{
	logInfo(mensaje : string) : Promise<void>
	logWarn(mensaje : string) : Promise<void>
	logError(mensaje : string) : Promise<void>
}
