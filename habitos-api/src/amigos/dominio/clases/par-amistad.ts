import { ObjectId } from "mongodb"

// La pareja como un solo valor escalar, para poder ponerle un índice único de
// verdad. Sobre el arreglo `participantes` no se puede: Mongo lo indexaría como
// multikey y el único acabaría exigiendo que cada usuario tuviera un solo amigo.
export class ParAmistad{
	static de(unoId : ObjectId | string, otroId : ObjectId | string) : string{
		const uno = typeof unoId === "string" ? unoId : unoId.toHexString()
		const otro = typeof otroId === "string" ? otroId : otroId.toHexString()

		// Ordenado, para que el par se vea igual pidan quien pida a quien.
		return [ uno, otro ].sort((a, b) => a.localeCompare(b)).join("|")
	}
}
