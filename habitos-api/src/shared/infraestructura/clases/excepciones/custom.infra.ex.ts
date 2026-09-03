export class CustomInfraEx extends Error{
	constructor(
		msg = "Ocurrió un error de infraestructura",
		name = "CustomExceptionInfrastructure"
	){
		super(msg)
		this.name = name
	}
}
