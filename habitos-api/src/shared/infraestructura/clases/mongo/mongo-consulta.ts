import { IQuery } from "@/shared/aplicacion/interfaces/query.interface"
import MongoConsultaFailedInfraEx from "@/shared/infraestructura/clases/excepciones/mongo/mongo-consulta-failed.infra.ex"
import { MONGO_DATABASE } from "@/shared/infraestructura/clases/mongo/mongo.tokens"
import { Inject } from "@nestjs/common"
import { Collection, Db, Document } from "mongodb"

/**
 * Base de toda lectura. Equivale a las clases *.query.ts de web_tickets, que
 * ahí ejecutaban SQL contra una vista.
*/
export abstract class MongoConsulta<INPUT, OUTPUT, DOC extends Document = Document>
	implements IQuery<INPUT, OUTPUT>{

	constructor(
		@Inject(MONGO_DATABASE)
			protected db : Db
	){}

	protected abstract NombreColeccion() : string

	protected abstract Consultar(coleccion : Collection<DOC>, input : INPUT) : Promise<OUTPUT>

	protected Coleccion() : Collection<DOC>{
		return this.db.collection<DOC>(this.NombreColeccion())
	}

	async obtener(input : INPUT) : Promise<OUTPUT>{
		try{
			return await this.Consultar(this.Coleccion(), input)
		}catch(error){
			console.error(`${this.constructor.name}: `, error)

			throw new MongoConsultaFailedInfraEx(
				`Falló la consulta sobre la colección ${this.NombreColeccion()}`
			)
		}
	}
}
