export class CustomDomainEx extends Error{
	constructor(
		msg = "Ocurrió un error de dominio",
		name = "CustomExceptionDomain"
	){
		super(msg)
		this.name = name
	}
}
