/**
 * Identidad de las entidades de dominio.
 *
 * A diferencia de la plantilla de web_tickets, el id es string: Mongo usa
 * ObjectId, que viaja como cadena hexadecimal de 24 caracteres. Convertirlo a
 * number lo rompería.
*/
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
