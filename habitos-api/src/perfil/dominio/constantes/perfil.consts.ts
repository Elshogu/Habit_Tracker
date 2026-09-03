export const LONGITUD_MAXIMA_NOMBRE_PERFIL = 40

/**
 * La foto se guarda como URL de Google (https://) o como data URI de una
 * imagen que la app ya redimensionó. 400 KB de texto ~ 300 KB de imagen: un
 * avatar de 256 px sobra, y evita montar almacenamiento de archivos para una
 * sola foto por usuario.
*/
export const LONGITUD_MAXIMA_FOTO = 400_000
