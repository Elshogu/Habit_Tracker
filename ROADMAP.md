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
| 4 | Día de gracia | Alta | ⬜ Pendiente | — |
| 5 | Estadísticas e histórico | Media | ⬜ Pendiente | — |
| 6 | Modo oscuro | Media | ⬜ Pendiente | — |
| 7 | Exportar datos | Media | ⬜ Pendiente | — |
| 8 | Interacción con amigos | Media | ⬜ Pendiente | — |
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

### 4. Día de gracia ⬜

Un comodín al mes que salva la racha ante un fallo. Perder 60 días por un
despiste hace abandonar.

Barato y encaja con el tono tranquilo de la app.

### 5. Estadísticas e histórico ⬜

Los datos ya están en `registros`, solo que nadie los mira más allá del mes
actual. Porcentaje por hábito, comparación entre meses, mejor y peor racha.

### 6. Modo oscuro ⬜

`userInterfaceStyle: "light"` en `app.json` se está **ignorando**: falta
`expo-system-ui`. O se instala y se fija el claro de verdad, o se monta el tema
oscuro.

### 7. Exportar datos ⬜

Un JSON o CSV desde el perfil. Va de la mano con el borrado de cuenta y con la
confianza general: nadie deja dos años de hábitos en una app de la que no puede
sacarlos.

### 8. Interacción con amigos ⬜

Los amigos son pasivos: se ven y ya. Un toque de ánimo, una reacción a una racha
nueva, o avisar cuando alguien cruza los 30 días.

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
- Archivos con **CRLF** y tabuladores en la API. Las sustituciones de texto por
  script tienen que usar `\r\n` o no encuentran nada.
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

```bash
# 1. Copiar .env, cambiar a demo y al puerto 5002
sed -e 's/^AUTH_PROVEEDOR=google/AUTH_PROVEEDOR=demo/' \
    -e 's/^APP_PORT=5001/APP_PORT=5002/' .env > /tmp/pruebas.env
cp /tmp/pruebas.env .env

# 2. Levantar y esperar a que arranque (tarda ~55 s)
npx nest start &

# 3. Ejecutar el script DESDE habitos-api, no desde una carpeta temporal:
#    necesita node_modules para dotenv y mongodb
node prueba.cjs

# 4. Restaurar el .env original SIEMPRE
```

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
   trampas concretas de este código y el prompt de revisión de seguridad.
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

Empieza diciéndome qué entendiste y cuál es el siguiente punto pendiente del
roadmap, sin escribir código todavía.
```
