/**
 * Tokens de inyección de la capa Mongo. Son constantes y no strings sueltos
 * para que un typo lo cache el compilador y no el arranque de Nest.
*/
export const MONGO_CLIENT = "MongoClient"
export const MONGO_DATABASE = "MongoDatabase"
