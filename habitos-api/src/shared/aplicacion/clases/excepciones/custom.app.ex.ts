export class CustomAppEx extends Error{
	constructor(
		msg = "Ocurrió un error de aplicación",
		name = "CustomAppEx"
	){
		super(msg)
		this.name = name
	}
}
