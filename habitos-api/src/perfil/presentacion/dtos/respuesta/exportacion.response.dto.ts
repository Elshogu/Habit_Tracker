import {
	DiaExportado,
	EmblemaExportado,
	HabitoExportado,
	PerfilExportado
} from "@/src/perfil/aplicacion/clases/dtos/casosUso/exportarDatos/exportar-datos.use-case.output.dto"

export class ExportacionResponseDTO{
	constructor(
		// Versión del formato del archivo, no de la app: si algún día cambia la
		// forma, quien lea una exportación vieja sabrá con qué se encuentra.
		readonly version : number,
		readonly generadoEn : string,
		readonly perfil : PerfilExportado,
		readonly habitos : readonly HabitoExportado[],
		readonly dias : readonly DiaExportado[],
		readonly emblemas : readonly EmblemaExportado[]
	){
		this.version = version
		this.generadoEn = generadoEn
		this.perfil = perfil
		this.habitos = habitos
		this.dias = dias
		this.emblemas = emblemas
	}
}
