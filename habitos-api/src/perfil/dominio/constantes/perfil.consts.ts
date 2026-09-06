export const LONGITUD_MAXIMA_NOMBRE_PERFIL = 40

// URL de Google o data URI ya redimensionado. 400 KB de texto ~ 300 KB de
// imagen: evita montar almacenamiento de archivos para una foto por usuario.
export const LONGITUD_MAXIMA_FOTO = 400_000

// Hosts de los que se acepta una foto por https. La app solo manda data URI
// para las fotos elegidas a mano, asi que lo unico legitimo por https es el
// avatar que devuelve Google al entrar.
//
// Sin esta lista, cualquiera podia apuntar su foto a un servidor propio: la
// pantalla de amigos la carga en el telefono del otro, incluso con la
// solicitud aun sin aceptar, y eso le entrega al dueno del servidor la IP y la
// hora de quien la vio.
export const HOSTS_FOTO_PERMITIDOS = [
	"lh3.googleusercontent.com",
	"lh4.googleusercontent.com",
	"lh5.googleusercontent.com",
	"lh6.googleusercontent.com"
] as const
