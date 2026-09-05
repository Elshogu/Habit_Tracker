// El id es string: Mongo usa ObjectId, que viaja como hexadecimal de 24
// caracteres. Convertirlo a number lo rompería.
export class Entidad{
	constructor(
		private id : string
	){
		this.id = id
	}

	getId() : string{
		return this.id
	}
}
