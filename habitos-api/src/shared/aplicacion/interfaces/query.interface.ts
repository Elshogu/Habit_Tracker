export interface IQuery<INPUT, OUTPUT>{
	obtener(input : INPUT) : Promise<OUTPUT>
}
