import MongoOperacionFailedInfraEx from "@/shared/infraestructura/clases/excepciones/mongo/mongo-operacion-failed.infra.ex"
import { IMongoRepositorio } from "@/shared/infraestructura/interfaces/mongo/mongo-repositorio.interface"
import { MONGO_DATABASE } from "@/shared/infraestructura/clases/mongo/mongo.tokens"
import { Inject } from "@nestjs/common"
import { Collection, Db, Document, MongoServerError } from "mongodb"

/**
 * Base de toda escritura contra Mongo.
 *
 * Ocupa el lugar que en la plantilla de web_tickets tenía SQLSP: la clase
 * concreta sólo declara sobre qué colección trabaja y qué operación hace; el
 * manejo de errores y la traducción a excepción de infraestructura viven aquí,
 * una sola vez.
*/
export abstract class MongoRepositorio<INPUT, OUTPUT, DOC extends Document = Document>
	implements IMongoRepositorio<INPUT, OUTPUT>{

	constructor(
		@Inject(MONGO_DATABASE)
			protected db : Db
	){}

	protected abstract NombreColeccion() : string

	protected abstract Operacion(coleccion : Collection<DOC>, input : INPUT) : Promise<OUTPUT>

	/** Hook opcional: la clase concreta lo sobreescribe si necesita loguear. */
	protected OnError(error : unknown, input : INPUT) : void{}

	protected Coleccion() : Collection<DOC>{
		return this.db.collection<DOC>(this.NombreColeccion())
	}

	async Execute(input : INPUT) : Promise<OUTPUT>{
		try{
			return await this.Operacion(this.Coleccion(), input)
		}catch(error){
			this.OnError(error, input)

			console.error(`${this.constructor.name}: `, error)

			throw new MongoOperacionFailedInfraEx(
				`Falló la operación sobre la colección ${this.NombreColeccion()}`
			)
		}
	}
}

/**
 * Un índice único rechazado devuelve el código 11000. En los upsert
 * concurrentes (dos toques al mismo cuadrito casi al mismo tiempo) eso no es
 * un fallo: es la garantía de que no se duplicó el registro.
*/
export const esErrorDuplicado = (error : unknown) : boolean =>
	error instanceof MongoServerError && error.code === 11000
