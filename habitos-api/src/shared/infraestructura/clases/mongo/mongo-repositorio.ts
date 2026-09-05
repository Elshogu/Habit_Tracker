import MongoOperacionFailedInfraEx from "@/shared/infraestructura/clases/excepciones/mongo/mongo-operacion-failed.infra.ex"
import { IMongoRepositorio } from "@/shared/infraestructura/interfaces/mongo/mongo-repositorio.interface"
import { MONGO_DATABASE } from "@/shared/infraestructura/clases/mongo/mongo.tokens"
import { Inject } from "@nestjs/common"
import { Collection, Db, Document, MongoServerError } from "mongodb"

// Base de toda escritura. La clase concreta declara colección y operación; el
// manejo de errores vive aquí una sola vez.
export abstract class MongoRepositorio<INPUT, OUTPUT, DOC extends Document = Document>
	implements IMongoRepositorio<INPUT, OUTPUT>{

	constructor(
		@Inject(MONGO_DATABASE)
			protected db : Db
	){}

	protected abstract NombreColeccion() : string

	protected abstract Operacion(coleccion : Collection<DOC>, input : INPUT) : Promise<OUTPUT>

	// Hook opcional: la clase concreta lo sobreescribe si necesita loguear.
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

// El código 11000 es un índice único rechazado. En upserts concurrentes no es
// un fallo: es la garantía de que no se duplicó el registro.
export const esErrorDuplicado = (error : unknown) : boolean =>
	error instanceof MongoServerError && error.code === 11000
