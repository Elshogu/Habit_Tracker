export interface IRepository<T>{
	ObtenerPorID(id : string) : Promise<T>
	Guardar(entidad : T) : Promise<T>
	Borrar(entidad : T) : Promise<void>
}
