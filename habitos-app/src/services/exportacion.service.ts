import * as Clipboard from "expo-clipboard";
import * as FileSystem from "expo-file-system/legacy";
import { Platform } from "react-native";

import { peticionAutenticada } from "@/interceptors";

export interface PerfilExportadoDTO {
  readonly nombre: string;
  readonly correo: string;
  readonly creadoEn: string;
  readonly mesObligatoriosVigente: string;
}

export interface HabitoExportadoDTO {
  readonly id: string;
  readonly nombre: string;
  readonly icono: string;
  readonly color: string;
  readonly tipo: string;
  readonly mesAsignado: string | null;
  readonly estado: string;
  readonly privado: boolean;
  readonly recordatorio: string | null;
  readonly frecuencia: {
    readonly modo: string;
    readonly diasSemana: readonly number[];
    readonly vecesPorSemana: number;
  };
  readonly creadoEn: string;
  readonly archivadoEn: string | null;
}

export interface DiaExportadoDTO {
  readonly habitoId: string;
  readonly fecha: string;
  readonly cumplido: boolean;
  readonly marcadoEn: string;
}

export interface EmblemaExportadoDTO {
  readonly codigo: string;
  readonly habitoId: string;
  readonly obtenidoEn: string;
}

export interface ExportacionDTO {
  readonly version: number;
  readonly generadoEn: string;
  readonly perfil: PerfilExportadoDTO;
  readonly habitos: readonly HabitoExportadoDTO[];
  readonly dias: readonly DiaExportadoDTO[];
  readonly emblemas: readonly EmblemaExportadoDTO[];
}

export const obtenerExportacion = (): Promise<ExportacionDTO> =>
  peticionAutenticada<ExportacionDTO>("perfil/exportacion");

/** Donde acabo el archivo, para poder decirselo al usuario con precision. */
export type DestinoExportacion = "carpeta" | "portapapeles";

export interface ResultadoExportacion {
  readonly destino: DestinoExportacion;
  readonly nombreArchivo: string;
  readonly dias: number;
}

// El nombre lleva la fecha para que dos exportaciones no se pisen en la misma
// carpeta.
const nombreDeArchivo = (generadoEn: string): string =>
  `caracol-${generadoEn.slice(0, 10)}.json`;

// Se guarda donde el usuario diga, con el selector de carpetas de Android. No
// se usa expo-sharing a proposito: es un modulo nativo mas y obligaria a
// recompilar el APK, mientras que esto ya viaja dentro de expo.
//
// Si el usuario cancela el selector, o en iOS donde no existe, el JSON se copia
// al portapapeles: peor que un archivo, pero mejor que quedarse sin los datos.
export const guardarExportacion = async (
  datos: ExportacionDTO
): Promise<ResultadoExportacion> => {
  const contenido = JSON.stringify(datos, null, 2);
  const nombreArchivo = nombreDeArchivo(datos.generadoEn);
  const dias = datos.dias.length;

  if (Platform.OS === "android") {
    const permiso =
      await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();

    if (permiso.granted) {
      const uri = await FileSystem.StorageAccessFramework.createFileAsync(
        permiso.directoryUri,
        nombreArchivo,
        "application/json"
      );

      await FileSystem.writeAsStringAsync(uri, contenido, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      return { destino: "carpeta", nombreArchivo, dias };
    }
  }

  await Clipboard.setStringAsync(contenido);

  return { destino: "portapapeles", nombreArchivo, dias };
};
