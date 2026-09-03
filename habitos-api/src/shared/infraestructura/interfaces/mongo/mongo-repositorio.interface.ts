export interface IMongoRepositorio<INPUT, OUTPUT>{
	Execute(input : INPUT) : Promise<OUTPUT>
}
