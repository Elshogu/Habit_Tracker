export class EnviarToqueUseCaseOutputDTO{
	constructor(
		readonly enviado : boolean,
		readonly nombre : string
	){
		this.enviado = enviado
		this.nombre = nombre
	}
}
