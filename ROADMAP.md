# Mapa de progreso

Funcionalidades pendientes de Caracol, en orden de prioridad. Se van tachando
según entran.

Las normas para subirlas están en [COMMITS.md](./COMMITS.md).

## Estado

| # | Funcionalidad | Prioridad | Estado | Versión |
|---|---|---|---|---|
| 1 | Borrar cuenta | Bloqueante | ✅ Hecho | `alpha 1.8.0` |
| 2 | Recordatorios | Alta | ✅ Hecho | `alpha 1.9.0` |
| 3 | Frecuencia por hábito | Alta | ✅ Hecho | `alpha 1.10.0` |
| 4 | Día de gracia | Alta | ✅ Hecho | `alpha 1.11.0` |
| 5 | Estadísticas e histórico | Media | ✅ Hecho | `alpha 1.12.0` |
| 6 | Modo oscuro | Media | ✅ Hecho | `alpha 1.14.0` |
| 7 | Exportar datos | Media | ✅ Hecho | `alpha 1.16.0` |
| 8 | Interacción con amigos | Media | ✅ Hecho | `alpha 1.17.0` |
| 9 | Nota del día | Baja | ⬜ Pendiente | — |
| 10 | Widget de pantalla de inicio | Baja | ⬜ Pendiente | — |
| 11 | Internacionalización | Baja | ⬜ Pendiente | — |

---

## Detalle

### 1. Borrar cuenta ✅

`DELETE /perfil` borra la cuenta y todo lo que cuelga de ella: hábitos,
registros, emblemas, sesiones y amistades. Doble confirmación en la app.

Google Play lo exige desde 2024 para cualquier app con cuentas.

Incluye el arreglo del token zombi: un access token de una cuenta borrada
seguía siendo válido hasta expirar y podía crear datos. Ahora el guard verifica
que el usuario exista en cada petición.

### 2. Recordatorios ✅

Hora opcional por hábito, de 05:00 a 23:00. La hora se guarda en el servidor
para que sobreviva a reinstalar; el aviso lo programa el teléfono con
`expo-notifications`, sin servidor de push.

Se reprograman de cero cada vez que cambia la lista de hábitos, y se cancelan al
cerrar sesión.

**Ampliado en `alpha 1.19.0`:** la hora se elige con dos ruedas, como las de un
cronómetro: se arrastran arriba y abajo y el valor del centro es el elegido.
Tres columnas, en formato de 12 horas: hora del 1 al 12, los sesenta minutos y
AM/PM. Antes era una rejilla de horas en punto, y
en punto es justo cuando suenan los avisos de todas las demás apps. El dominio y
el programador ya aceptaban `HH:MM` con minutos; el tope estaba solo en el
selector.

El servidor sigue guardando `HH:MM` en 24 horas: la conversión vive en
`utilities/hora.ts`. Medianoche y mediodía son donde falla un `+12` ingenuo, así
que el 12 se trata antes que el resto (12 AM son las 00, 12 PM son las 12).

Al pasar a 12 horas desaparece el suelo de las 5 de la mañana que tenía la
rejilla vieja: con 1–12 y AM/PM, restringirlo dejaría huecos muertos en la
rueda. El dominio ya aceptaba cualquier `HH:MM`, así que no cambia nada del
servidor.

El resaltado sigue al dedo, no al frenazo: el color y el tamaño de cada número
salen de su distancia al centro de la caja, leída en el hilo de UI con
`useAnimatedScrollHandler`. Antes dependían de qué índice había quedado
elegido, que sólo se sabe al terminar el arrastre, así que el número se
encendía tarde. Es el mismo patrón que `DiaCuadrito`: un valor compartido y un
estilo animado por elemento, sin re-renderizar sesenta minutos por fotograma.

La rueda lleva `nestedScrollEnabled`: las tres pantallas que usan el editor lo
meten dentro de su propio `ScrollView` vertical, y sin esa bandera Android da el
gesto al padre — la página se desplaza y la rueda se queda quieta. En iOS el
anidado va por defecto.

La rueda es un `ScrollView` con `snapToInterval`, no un selector nativo: eso
sería otro módulo y otro APK. Engancha `onMomentumScrollEnd` **y**
`onScrollEndDrag`, porque un arrastre lento y soltado sin inercia no dispara el
primero y el valor se quedaría sin aplicar.

Y la app manda dos avisos propios, a las **8:10 y a las 20:10**, con los hábitos
que tocan ese día. Se agenda uno por día de la semana en vez de uno diario, así
los días en que no toca ningún hábito no suena nada. Se apagan desde el perfil.

El texto se decide **al programar, no al sonar**: una notificación local lleva
su contenido fijo desde que se agenda. Poner "te faltan N" en el momento de
sonar pediría una tarea en segundo plano, que es un módulo nativo más y un APK
nuevo. Se rehacen cada vez que cambia la lista de hábitos, que es cuando la
cuenta cambia.

### 3. Frecuencia por hábito ✅

Tres modos por hábito:

- **Diario**: como siempre.
- **Días fijos**: eliges qué días de la semana tocan. Los que no tocan salen
  con borde discontinuo en la espiral y ni suman ni rompen.
- **N por semana**: eliges un número; la semana cumple o no cumple.

La racha se mide siempre en **días marcados en verde dentro de un tramo sin
fallos**, sea cual sea el modo, así que los emblemas siguen queriendo decir lo
mismo en los tres. Lo que cambia entre modos es qué rompe el tramo.

Los hábitos anteriores no traen el campo y se leen como diarios, que es lo que
eran. Sin migración.

### 4. Día de gracia ✅

Un comodín **por hábito y por mes**, automático: nadie lo pide, se gasta solo al
toparse con el primer fallo del mes.

El comodín **no suma** a la racha, sólo impide que el tramo se rompa. Así se
conserva lo de la frecuencia: la racha sigue siendo días marcados en verde, y
"racha7" quiere decir siete días hechos, con comodín o sin él.

Qué perdona cada modo:

- **Diario**: ese día suelto.
- **Días fijos**: ese día que tocaba. Un día que no tocaba nunca gasta comodín.
- **N por semana**: esa semana floja entera, a cuenta del mes de su lunes.

Dos reglas que lo acotan:

- Sólo hace de puente **entre dos días verdes**. Sin un día cumplido por detrás
  no hay racha que salvar; sin esta condición el recorrido se iría hacia atrás
  perdonando un día por mes para siempre y el bucle no terminaría.
- Uno al mes de verdad: dos fallos seguidos vuelven a cortar el tramo.

**Sin cambios en la base.** El gasto se deduce recorriendo las fechas cumplidas,
así que no hay campo nuevo, ni migración, ni nada que pueda quedar
desincronizado con los registros.

La API devuelve `diasGracia` en `PUT /registros`, `DELETE /registros` y
`GET /registros/mes`. La espiral los pinta en ámbar, con borde marcado: ni verde
ni rojo, porque no se cumplió pero tampoco rompió nada.

Incluye dos arreglos que salieron de aquí:

- `GET /registros/mes` calculaba la racha con el cálculo **diario**, ignorando la
  frecuencia del hábito, mientras que marcar el día sí la usaba. En un hábito de
  días fijos, marcar daba un número y recargar el mes daba otro. Entró en
  `alpha 1.10.0`; ahora el controlador carga el hábito y usa `RachaFrecuencia`.
- `FechaHabito.diaAnterior` está memoizado. El cálculo de la mejor racha con
  comodín recorre la ventana hacia atrás desde cada día cumplido y pedía el
  mismo día anterior miles de veces: eran 52 ms por marcado. Ahora 1.3 ms.

**Arreglado en `alpha 1.18.0`:** el marcado optimista estaba roto en los días
perdonados. La espiral pinta el comodín por encima de la marca, y al tocar un
día ámbar sólo cambiaba `estados`, no `diasGracia`, así que el cuadrito seguía
ámbar hasta que contestaba el servidor y parecía que no respondía. Ahora marcar
un día lo saca también de los salvados.

Y el comodín se explica: el pie de Inicio dice si queda o en qué mes vuelve, y
al tocar un día salvado la hoja cuenta qué pasó y que marcarlo lo libera.

**Cambiado en `alpha 1.20.0`:** la racha se cuenta **hasta el último día verde,
no hasta hoy**. Anclada a hoy, rellenar días pasados dejaba el contador en cero
hasta que el tramo alcanzaba la fecha actual: se marcaban cinco días seguidos y
se seguía viendo un cero, y luego saltaba de golpe. Ahora cuenta desde el primer
verde y crece de uno en uno. `Racha.ultimaCumplida` da el ancla, y lo usan
marcar, limpiar, la vista del mes, las estadísticas y la ficha del amigo, para
que los cinco digan el mismo número.

El comodín sigue igual: tapa un hueco **dentro** del tramo, y dos huecos
seguidos lo cortan.

Y el destello rojo al marcar en verde un día perdonado: `DiaCuadrito` animaba el
índice del estado e interpolaba sobre `[vacío, verde, rojo, ámbar]`, así que ir
de ámbar (3) a verde (1) cruzaba el 2 y pintaba rojo por el camino. Ahora se
mezcla entre los dos colores del cambio, sin recorrer la paleta.

**Rehecho en `alpha 1.21.0`:** el comodín dejó de ser automático. Un día en rojo
es un fallo declarado y **corta la racha**; si queda comodín ese mes, la app
pregunta antes si quieres gastarlo. La decisión se guarda en el registro
(`comodin : true`) en vez de deducirse, que es lo que permite preguntarla.

`DiaGracia` desaparece. `Racha` y `RachaFrecuencia` reciben ahora un conjunto de
días perdonados y sólo lo leen. Se fue con él la maraña de guardas que hacía
falta para adivinar dónde gastar el comodín sin que el usuario opinara.

El tope de uno por hábito y mes se comprueba al escribir: un segundo intento en
el mismo mes se rechaza. Cambiar de idea sobre el **mismo** día sí se permite.
Marcar en verde nunca lo gasta.

Sin migración: los registros anteriores no traen `comodin` y se leen como no
perdonados, que es lo que eran.

### 5. Estadísticas e histórico ✅

Pantalla "Tu historia", desde el perfil. Resumen global, barras de los últimos
seis meses y una tarjeta por hábito con su porcentaje.

`GET /registros/estadisticas?meses=N`, acotado entre 1 y 24.

El porcentaje se calcula contra los **días que tocaban**, no contra el
calendario: un hábito de tres días por semana no pasaría del 43 % aunque no
fallara ninguno. El tramo arranca en el nacimiento del hábito o en su marca más
antigua si se rellenó historia previa, y el mes en curso se corta en hoy.

Sólo entran los hábitos activos: los archivados hundirían los porcentajes de
meses en los que ni existían.

### 6. Modo oscuro ✅

Tres opciones en Perfil → Apariencia: **Sistema**, **Claro**, **Oscuro**. La
elección se guarda en SecureStore, no en el backend: es un ajuste del aparato,
y meter otro módulo nativo solo para guardarla obligaría a recompilar.

`temaClaro` y `temaOscuro` cumplen la misma interfaz `AppTheme`, así que si a
uno le falta un color no compila. Los doce colores de hábito tienen versión
aclarada: los tonos apagados se hunden sobre fondo oscuro.

El fondo oscuro es marrón (`#1C1611`), no negro: mantiene la calidez de la
paleta.

**Lo importante del cambio:** ya no existe ningún `import { theme }` estático.
Un color leído así se quedaba clavado en el claro para siempre. Todo pasa por
`useTheme()` o por `useColorDeHabito()`. La regla vale para lo que venga: si un
componente nuevo importa `theme` directo, está roto en oscuro y no lo avisa
nadie.

También se instaló `expo-system-ui` y `userInterfaceStyle` pasó a `automatic`.
Al arrancar en frío con el móvil en oscuro se ve un instante del fondo claro de
`app.json`: esa clave no admite variante oscura y no hay manera limpia de
evitarlo.

### 7. Exportar datos ✅

`GET /perfil/exportacion` devuelve todo lo que el borrado de cuenta se llevaría:
perfil, hábitos (activos **y archivados**), el histórico completo de marcas y los
emblemas. Botón "Exportar mis datos" en el perfil, justo encima del de borrar la
cuenta, que es el orden en que se usan.

**La API devuelve la estructura; el archivo lo arma el teléfono.** Así el formato
vive en el cliente y pasar de JSON a CSV algún día no toca el endpoint. Hoy es
JSON con sangría, que es sin pérdida y cabe en un solo archivo.

Se guarda con el selector de carpetas de Android (`StorageAccessFramework` de
`expo-file-system/legacy`), y si se cancela cae al portapapeles con
`expo-clipboard`. **No se usa `expo-sharing` a propósito**: sería un módulo
nativo más y obligaría a recompilar el APK; los dos que se usan ya viajan dentro
del binario actual, así que esta funcionalidad no pide build nuevo.

Lo que **no** sale en el archivo, a propósito: las sesiones, que guardan los
hashes de refresh token, y el `googleSub`, que identifica la cuenta de Google.
Ninguno le sirve al usuario y los dos sirven para suplantarlo. Hay una prueba
que falla si alguien los añade.

El archivo lleva `version: 1`. Si cambia la forma, quien abra una exportación
vieja sabrá con qué se encuentra.

### 8. Interacción con amigos ⬜

Los amigos son pasivos: se ven y ya. Un toque de ánimo, una reacción a una racha
nueva, o avisar cuando alguien cruza los 30 días.

**Adelantado en `alpha 1.15.0`:** tocar a un amigo abre su ficha
(`GET /amigos/:amistadId`) con sus hábitos visibles, la racha de cada uno y
desde cuándo son amigos. El permiso vive en el filtro de Mongo: la consulta
sólo encuentra la amistad si quien pregunta es participante, así que un id
ajeno responde lo mismo que uno inventado. Los hábitos salen de
`FechasPublicasQuery`, la única barrera de las metas privadas, y el nombre y la
foto de `PerfilesPublicosQuery`, que nunca devuelve el correo.

**Los toques, en `alpha 1.17.0`.** Desde la ficha de un amigo se le manda
ánimo (💪) o una felicitación (🎉). Le aparece la próxima vez que abre la app,
en su pantalla de Amigos, y mientras tanto suma al globo del avatar.

**Sin texto libre, a propósito.** Un mensaje abierto entre gente que se agregó
por un código es una vía de acoso, y moderarlo costaría más que toda la
funcionalidad. Con dos tipos fijos se dice lo que hay que decir.

**Uno por amigo y día**, y el tope vive en un índice único sobre
`(deUsuarioId, paraUsuarioId, dia)`: dos peticiones a la vez no pueden colarse
las dos. El segundo del día responde `enviado : false`, que no es un error sino
la regla aplicándose, y el teléfono lo dice sin pintar nada en rojo.

**Sin servidor de push**, igual que los recordatorios. Se ve al abrir, con el
mismo patrón que ya usaban las solicitudes: `GET /amigos/pendientes` devuelve
ahora `{ total, toques }` y el globo suma las dos cosas. `total` conserva su
significado, así que una app ya instalada no se entera del campo nuevo. Si
alguna vez se quiere push de verdad, se apoya encima de esta misma fila: nada
de lo hecho aquí sobra.

Leer la lista los marca como vistos: abrirla **es** enterarse, y un botón de
"marcar leído" para algo que ya estás mirando sobra.

Cuidado con el orden de las rutas: `@Get("toques")` va **antes** de
`@Get(":amistadId")` o Nest toma "toques" por un id de amistad y la ruta no se
alcanza nunca. Hay una comprobación de esto en la prueba contra la API.

### 9. Nota del día ⬜

Al marcar en rojo, poder escribir por qué. Un campo en `RegistroDocumento`.
Convierte el tracker en algo que enseña patrones, no solo que puntúa.

### 10. Widget de pantalla de inicio ⬜

Marcar el día sin abrir la app. Reduce mucho la fricción diaria, pero pide
código nativo por plataforma.

### 11. Internacionalización ⬜

Todo el texto está en español y escrito a mano en los componentes. Cuanto más
tarde se monte, más caro.

---

### Ajustes completos al crear un hábito, `alpha 1.18.0`

`EditorHabito` escondía frecuencia, recordatorio y privado tras una prop que se
llamaba `permitePrivado` pero gobernaba las tres. Sólo el perfil la pasaba, así
que al registrarse y al cerrar el mes se creaban hábitos con nombre, icono y
color, y había que entrar a editar cada uno para lo demás.

La prop se llama ahora `mostrarAjustes`, que es lo que hace, y la pasan las tres
pantallas. Del lado del servidor, `HabitoElegidoRequestDTO` acepta los tres
campos (lo usan onboarding y cierre de mes) y los dos casos de uso los validan
con las mismas reglas que crear desde el perfil. `ResolverCierreMesUseCase` los
descartaba explícitamente: los obligatorios del mes nuevo nacían diarios aunque
el usuario hubiera elegido otra cosa.

Sin migración: quien no los manda sigue saliendo diario, sin recordatorio y
público, que es lo que ya eran.

### Cambio instantáneo entre hábitos, `alpha 1.21.0`

La caché de la espiral vivía en un `useRef` dentro del hook: se perdía al
desmontar la pantalla, y cada regreso a Inicio la pintaba en blanco durante la
ida y vuelta a la red. Ahora vive fuera del hook, y al abrir Inicio se precarga
el mes de **todos** los hábitos en paralelo. Son siete peticiones como mucho, y
a cambio pasar de uno a otro es instantáneo.

## Revisión de seguridad

Prompt para pasar tras cada funcionalidad nueva, antes de darla por cerrada.
Copiar tal cual:

```
Actúa como un experto en Ciberseguridad y Auditor de Código (SAST).

Analiza el código que acabamos de agregar y su interacción con el resto,
buscando:

- Fugas de datos: variables que expongan información sensible en logs,
  respuestas de API o almacenamiento local.
- Vulnerabilidades lógicas: fallas en autenticación, autorización (BOLA/IDOR)
  o validación de datos.
- Inyecciones: SQLi, NoSQL, XSS, Command Injection o SSRF.
- Secretos expuestos: API keys, tokens o contraseñas escritas en el código.

Por cada peligro encontrado genera un reporte con: nivel de riesgo
(Crítico/Alto/Medio), ubicación exacta del código, explicación del peligro y la
solución corregida.

Reglas:
- Reproduce cada hallazgo antes de reportarlo. Si no puedes demostrarlo, dilo.
- Verifica también el camino completo, no solo el archivo nuevo: un campo que
  viaja del cliente a la base pasa por DTO, caso de uso y repositorio.
- Revisa que un PATCH parcial no borre en silencio un campo que no venía en la
  petición.
- Comprueba que toda consulta y escritura filtre por el usuario del token.
- No reportes lo que no puedas sustentar. Prefiero un informe vacío a uno
  inflado.
```

### Comprobaciones que ya han encontrado fallos reales

Vale la pena repetirlas en cada tanda, porque cada una destapó algo:

| Comprobación | Qué encontró |
|---|---|
| Índice único sobre un campo de arreglo | Cada usuario podía tener un solo amigo |
| PATCH parcial sin un campo opcional | Un hábito privado se volvía público en silencio |
| URL de imagen con host libre | Píxel de rastreo: la IP de quien viera tu foto |
| Token válido tras borrar la cuenta | Seguía creando datos durante una hora |
| Alcance de una consulta compartida | Se podían marcar días en un hábito archivado |
| Config parseada pero no usada | El límite de velocidad de `/auth` no se aplicaba |

---

# Cómo se está trabajando

Esta sección existe para que otra sesión pueda retomar sin repetir errores ya
cometidos. Describe el método, no la teoría.

## Método

**Leer antes de escribir.** Ningún archivo se modifica sin haberlo leído. Antes
de añadir algo se busca cómo lo resuelve ya el proyecto y se copia ese patrón,
no uno propio.

**Verificar en vez de afirmar.** Cuando algo se puede comprobar con una
herramienta, se comprueba. Si no se ha comprobado, se dice. Un "debería
funcionar" sin ejecutar nada no vale como resultado.

**Reproducir antes de dar por arreglado.** Para un fallo serio se revierte el
arreglo y se comprueba que la prueba falla; luego se restaura y se comprueba que
pasa. Si no se puede demostrar el fallo, no se afirma que existía.

**Contar los fallos propios.** Cuando algo introducido aquí resulta estar mal,
se dice claramente y se corrige. Ejemplos reales de esta sesión: se introdujo el
token que seguía vivo tras borrar la cuenta, se dio por buena una verificación
que en realidad no comprobaba nada, y se fecharon once commits en el futuro.

**Preguntar solo cuando cambia el trabajo.** Si dos lecturas del encargo llevan
a implementaciones distintas y caras, se pregunta antes. Para lo demás se decide
y se explica la decisión.

**Alcance.** Se entrega lo pedido, entero. Si algo queda fuera, se dice cuál y
por qué, en vez de recortar en silencio.

## Estilo del código

- Arquitectura por capas en la API: `dominio / aplicacion / infraestructura /
  presentacion`. En la app: `pages / hooks / services / adapters / models`.
- Todo en español, incluidos nombres de clases y variables.
- Archivos con **tabuladores** y saltos **LF** en la API. Antes decía CRLF aquí,
  pero se comprobó y ninguno de los 226 `.ts` lo usa: buscar `\r\n` en un script
  no encuentra nada.
- Comentarios cortos, pocos y sobre el **porqué**, nunca sobre el qué. Si el
  comentario repite lo que dice la línea de abajo, sobra.
- Las reglas de negocio viven en `dominio`, sin Nest ni Mongo delante, para
  poder probarlas solas.

## Cómo se verifica

Nada se da por cerrado sin esto:

```bash
# API
cd habitos-api
npx tsc --noEmit          # 0 errores
npm run lint              # 0 errores
npm test                  # todas en verde

# App
cd habitos-app
npx tsc --noEmit
npm run lint
npx expo export --platform android --output-dir <temporal>
```

Y además, para cualquier cosa que toque la base o los endpoints, una prueba
real contra la API levantada:

`main.ts` hace `import "dotenv/config"`, y dotenv **no pisa** las variables que ya
existen en el entorno. Así que no hace falta tocar el `.env`: basta con pasarlas
delante del comando. Antes aquí se copiaba y se restauraba el `.env`, que es un
paso de más y deja el archivo real expuesto a un fallo a media prueba.

```bash
# 1. Levantar en 5002, en modo demo y contra una base aparte, sin tocar .env.
#    La base separada evita meter usuarios demo- entre los datos reales, que es
#    lo que luego obliga a borrar. Tarda ~55 s en arrancar.
AUTH_PROVEEDOR=demo APP_PORT=5002 APP_ENV=dev MONGO_DATABASE=caracol_pruebas \
  npx nest start &

# 2. Esperar a que responda antes de lanzar nada
until curl -s -o /dev/null http://127.0.0.1:5002/caracol/api/v1/habitos/catalogo
do sleep 2; done

# 3. Ejecutar el script DESDE habitos-api: necesita node_modules
node <script-de-prueba>.cjs

# 4. Al terminar, matar por PID sacado de ss/netstat. pkill no siempre basta
kill $(ss -ltnp | grep ':5002' | grep -oP 'pid=\K[0-9]+' | head -1)
```

El `prueba.cjs` que se citaba aquí no está en el repo: era un archivo suelto de
una sesión y se perdió. Cada tanda escribe el suyo.

Dos cosas que hay que saber al escribirlo:

- El onboarding recibe `{ obligatorios : [...], opcionales : [...] }`, no una
  lista plana. `GET /habitos` devuelve el arreglo directo, no envuelto.
- La API contesta **HTTP 200 con un cuerpo `{code, message}`** cuando rechaza
  algo. El status no distingue éxito de fallo: hay que mirar el cuerpo, igual
  que hacen las pruebas e2e.

En modo demo, cualquier cadena vale como `idToken` y crea un usuario distinto,
que es como se simulan varios usuarios a la vez.

## Limpieza de datos de prueba

Los usuarios de prueba quedan con `googleSub` empezando por `demo-`. Se borran
al terminar, pero **nunca sin enseñar antes la lista exacta** de lo que va a
caer, marcando qué se borra y qué se deja. Se borra por identificador exacto, no
por patrón amplio.

Las dos cuentas reales del dueño no se tocan jamás.

## Trampas concretas de este proyecto

Cada una costó tiempo o causó un fallo:

| Trampa | Qué pasa |
|---|---|
| `PATCH` parcial | Un campo opcional ausente **no** puede significar "bórralo". Ya rompió `privado` una vez. Sólo un `null` explícito borra |
| Índice único sobre un arreglo | Mongo lo indexa como *multikey*: el único acaba aplicando a cada elemento, no al conjunto |
| `[ -z "$(git diff ...)" ]` | Si el comando falla devuelve vacío y da un falso positivo. Usar `git diff --quiet` |
| Límite de `/auth` | Son 20 logins por minuto **de verdad** desde `alpha 1.0.16`. Una tanda de pruebas encadenadas devuelve 429; hay que esperar la ventana |
| Fechas de commit | No se tocan. Y si alguna vez se piden repartidas, comparar contra el reloj real antes de asignar |
| Puerto 5002 ocupado | `pkill -f "nest start"` no siempre basta. Matar por PID sacado de `netstat` |
| Ventanas de racha | Al marcar un día pasado, la ventana debe llegar **hasta hoy**, no hasta el día marcado |

## Estado de las herramientas

- La API corre en el 5001 y Metro en el 8081, lanzados por el dueño en sus
  propias terminales. No se matan.
- El puerto 5002 es el de pruebas.
- Hay módulos nativos pendientes de compilar (`expo-clipboard`,
  `expo-notifications`): la app necesita un APK nuevo por EAS para usarlos. Todo
  lo demás es JavaScript y basta con reiniciar Metro con `--clear`.

---

# Probar en otro dispositivo o en otra red

Todo esto hay que rehacerlo al cambiar de máquina, de teléfono o de wifi. Es la
causa número uno de "no conecta".

## 1. Los `.env` no están en git

Están en `.gitignore` a propósito, así que en una máquina nueva no existen. Hay
que crearlos a mano copiando los `.env.example` y rellenando los valores.

`habitos-api/.env` necesita: `APP_ENV`, `APP_PORT`, `APP_CORS_ORIGENES`,
`MONGO_URI`, `MONGO_DATABASE`, `MONGO_TIMEOUT_MS`, `AUTH_PROVEEDOR`,
`AUTH_JWT_SECRET`, `AUTH_JWT_MINUTOS_VIGENCIA`, `AUTH_REFRESH_DIAS_VIGENCIA`,
`GOOGLE_CLIENT_IDS`, `RATE_LIMIT_TTL_MS`, `RATE_LIMIT_MAX`,
`RATE_LIMIT_AUTH_MAX`.

`habitos-app/.env` necesita: `EXPO_PUBLIC_CARACOL_API_URL`,
`EXPO_PUBLIC_GOOGLE_CLIENT_ID_WEB`, `EXPO_PUBLIC_GOOGLE_CLIENT_ID_ANDROID`,
`EXPO_PUBLIC_GOOGLE_CLIENT_ID_IOS`.

Comprobar que quedaron bien, sin imprimir secretos:

```bash
cd habitos-api && npm run diagnostico
```

## 2. La IP de la API

Es lo que más se olvida. `EXPO_PUBLIC_CARACOL_API_URL` lleva la IP de la máquina
en la red local, **no** `localhost`: el teléfono no comparte el localhost del
ordenador.

```
EXPO_PUBLIC_CARACOL_API_URL=http://<IP-DE-TU-MAQUINA>:5001/caracol/api/v1
```

Sacar la IP en Windows:

```powershell
Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -ne '127.0.0.1' }
```

Esa IP **cambia al reconectarse al router o al cambiar de wifi**. Si la app deja
de conectar de golpe, es lo primero que hay que mirar.

Después de tocar este archivo hay que reiniciar Metro con `--clear`: las
variables `EXPO_PUBLIC_*` se hornean dentro del bundle y no se releen solas.

```bash
cd habitos-app && npm start -- --clear
```

## 3. El cortafuegos de la máquina nueva

Windows bloquea las conexiones entrantes cuando la red está marcada como
**pública**, que es lo que hace por defecto con una wifi desconocida. El
teléfono no alcanzará ni la API ni Metro.

En PowerShell **como administrador**:

```powershell
Set-NetConnectionProfile -InterfaceAlias Ethernet -NetworkCategory Private
New-NetFirewallRule -DisplayName "Caracol API 5001" -Direction Inbound -Protocol TCP -LocalPort 5001 -Action Allow -Profile Private
New-NetFirewallRule -DisplayName "Expo Metro 8081" -Direction Inbound -Protocol TCP -LocalPort 8081 -Action Allow -Profile Private
```

Cambiar `Ethernet` por el nombre real del adaptador si es wifi.

En **Linux con firewalld** (Arch, Fedora) pasa lo mismo: la interfaz cae en la
zona `public`, que no abre nada más que `ssh`. Se comprueba así, sin privilegios:

```bash
firewall-cmd --get-active-zones   # que interfaz esta en que zona
firewall-cmd --list-ports         # vacio = 5001 y 8081 cerrados
```

Y se abre, con `sudo`:

```bash
sudo firewall-cmd --zone=public --add-port=5001/tcp --add-port=8081/tcp --permanent
sudo firewall-cmd --reload
```

Cambiar `public` por la zona que devuelva `--get-active-zones` si es otra.

## 4. La lista de IPs de MongoDB Atlas

Atlas sólo acepta conexiones desde IPs autorizadas. Una red nueva significa una
IP pública nueva, y el síntoma es un timeout al arrancar la API, no un error de
credenciales.

En Atlas: *Network Access* → *Add IP Address* → *Add Current IP Address*.

Si el error dice `bad auth : Authentication failed` **no es esto**: eso es
usuario o contraseña mal en `MONGO_URI`.

## 5. El teléfono y el APK

El dispositivo tiene que estar en **la misma red** que la máquina. Datos móviles
no sirven: la IP local no es alcanzable desde fuera.

Hay módulos nativos en juego (`expo-clipboard`, `expo-notifications`), así que
un teléfono nuevo necesita el APK del development build, no Expo Go:

```bash
cd habitos-app && npx eas-cli@latest build --profile development --platform android
```

El APK se instala escaneando el QR de la página de EAS. Después se abre la app
**Caracol**, no Expo Go, y desde ahí se conecta a Metro.

## 6. Google, sólo si cambia el keystore

Si se compila con EAS el keystore es el mismo siempre, así que **no hay que
tocar nada** en Google Cloud aunque cambie la máquina.

Sólo hace falta volver a registrar la huella SHA-1 si se compila en local con
`npx expo run:android`, porque ahí se usa el keystore de depuración de esa
máquina, que es distinto. La huella se saca así:

```bash
cd habitos-app && npx eas-cli@latest credentials --platform android
```

Y se pega en Google Cloud Console, en el client ID de Android, junto con el
paquete `com.karel.caracol`.

## Orden para diagnosticar cuando no conecta

1. ¿La API responde en la propia máquina? `curl http://127.0.0.1:5001/caracol/api/v1/habitos/catalogo`
2. ¿Responde por la IP de red? Mismo `curl` cambiando `127.0.0.1` por la IP.
   Si aquí falla, es el cortafuegos.
3. ¿La IP del `.env` de la app coincide con la real?
4. ¿Se reinició Metro con `--clear` después de cambiarla?
5. ¿El teléfono está en la misma wifi?

---

# Prompt para retomar en otra sesión

Copiar tal cual al empezar un chat nuevo:

```
Vas a continuar el desarrollo de Caracol, un habit tracker con API NestJS +
MongoDB Atlas (habitos-api) y app Expo + React Native (habitos-app).

Antes de escribir una sola línea, lee y entiende:

1. README.md — qué es el proyecto y cómo se arranca.
2. COMMITS.md — las reglas de commits. Son obligatorias: mensaje de una sola
   línea sin cuerpo, formato "TITULO EN MAYUSCULAS - alpha X.Y.Z", numerado
   semántico, autoría únicamente de elshogu sin coautores ni firmas, y no se
   tocan las fechas.
3. ROADMAP.md — este archivo: lo que falta, cómo se está trabajando, las
   trampas concretas de este código, qué cambiar para probar en otra máquina o
   en otra red, y el prompt de revisión de seguridad.
4. habitos-api/src/shared/ — las clases base de Mongo y la configuración, que
   es donde se ve el patrón que sigue todo lo demás.
5. Una rebanada vertical completa de la API, por ejemplo habitos-api/src/amigos/
   entera, para entender cómo se reparten dominio, aplicación,
   infraestructura y presentación.
6. habitos-app/src/pages/Inicio/ — la pantalla principal, la espiral y los
   hooks, que es donde está la lógica de interfaz más delicada.

Método de trabajo esperado:

- Lee un archivo antes de modificarlo y copia el patrón que ya existe.
- Verifica con herramientas en vez de afirmar. Si no lo comprobaste, dilo.
- Para cualquier arreglo serio, reproduce el fallo antes y demuestra que
  desaparece después.
- Nada se da por cerrado sin tsc, lint, las pruebas, y una prueba real contra
  la API levantada si toca endpoints o base de datos.
- No borres nada de la base sin enseñar antes la lista exacta de lo que cae.
- Si te equivocas, dilo claramente y corrígelo.
- Pregunta solo cuando dos lecturas del encargo lleven a trabajos distintos y
  caros; para lo demás decide y explica por qué.

Cuando termines una funcionalidad: pasa el prompt de revisión de seguridad que
está en ROADMAP.md, actualiza la tabla de estado de ese mismo archivo, haz el
commit siguiendo COMMITS.md y súbelo.

Si algo deja de conectar entre el teléfono y la API, no improvises: sigue el
apartado "Probar en otro dispositivo o en otra red" de ROADMAP.md, que tiene
el orden exacto para diagnosticarlo. La causa casi siempre es la IP del .env,
el cortafuegos o la lista de IPs de Atlas.

Empieza diciéndome qué entendiste y cuál es el siguiente punto pendiente del
roadmap, sin escribir código todavía.
```
