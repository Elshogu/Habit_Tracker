# Caracol API

API del habit tracker **Caracol**. NestJS con la arquitectura hexagonal de la plantilla DIyS
(`diys-template-api/ARQUITECTURA.md`), con MongoDB Atlas en lugar de PostgreSQL.

- Login con Google, sin contraseñas almacenadas.
- JWT propio de vida corta + refresh token rotativo.
- Hábitos: 2 obligatorios que se renuevan cada mes y hasta 5 opcionales (7 activos como tope).
- Registros diarios en verde o rojo, rachas y emblemas calculados en el servidor.

---

## 1. Requisitos

- Node.js 22
- Una cuenta gratuita de MongoDB Atlas
- Un proyecto en Google Cloud Console (sólo para `AUTH_PROVEEDOR=google`)

## 2. Arrancar en 5 minutos, sin credenciales

```bash
npm install
cp .env.example .env
```

En `.env`:

```bash
# genera el secreto:
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Pega el resultado en `AUTH_JWT_SECRET`, pon tu `MONGO_URI` (sección 3) y deja `AUTH_PROVEEDOR=demo`.

```bash
npm run start:dev
```

Con `AUTH_PROVEEDOR=demo` el endpoint de login acepta cualquier cadena como `idToken` y la usa como
identidad, así se puede desarrollar la app completa antes de tener credenciales de Google. Cadenas
distintas simulan usuarios distintos. **El modo demo se niega a arrancar con `APP_ENV=prod`.**

```bash
curl -X POST http://localhost:5001/caracol/api/v1/auth/google \
     -H "Content-Type: application/json" \
     -d '{"idToken":"karel","dispositivo":"curl"}'
```

## 3. MongoDB Atlas paso a paso

1. Entra a <https://cloud.mongodb.com> y crea una cuenta.
2. **Create a cluster** → tier **M0 Free** → la región más cercana (`us-east-1` sirve desde México).
3. **Database Access** → *Add New Database User* → autenticación por contraseña. Usuario
   `caracol_app`, contraseña generada. Rol: *Read and write to any database*.
4. **Network Access** → *Add IP Address*. Para desarrollo, `0.0.0.0/0` es lo cómodo; para producción,
   la IP del servidor donde despliegues.
5. **Connect** → *Drivers* → copia la cadena `mongodb+srv://...` y pégala en `MONGO_URI`, sustituyendo
   `<password>` por la contraseña real.

Los índices (incluido el único de `registros`, que es el que hace idempotente el marcado) se crean
solos al arrancar: `MongoModule.forRoot()` llama a `CrearIndices`.

## 4. Google Cloud Console paso a paso

1. <https://console.cloud.google.com> → **New Project** → nómbralo `caracol`.
2. **APIs & Services → OAuth consent screen**: tipo *External*, nombre de la app, tu correo de soporte.
   Mientras esté en *Testing*, agrega tu propia cuenta en *Test users*.
3. **APIs & Services → Credentials → Create Credentials → OAuth client ID**. Necesitas **tres**:
   - **Web application** — es el que usa Expo Go. En *Authorized redirect URIs* agrega
     `https://auth.expo.io/@tu-usuario-expo/caracol`.
   - **Android** — `package name` igual al `android.package` de `app.json` y la huella SHA-1 de tu
     keystore de desarrollo.
   - **iOS** — el `bundleIdentifier` de `app.json`.
4. Copia los tres client IDs a `GOOGLE_CLIENT_IDS`, separados por coma. El backend acepta cualquiera de
   ellos como `aud` del `id_token`, que es exactamente lo que Google emite según la plataforma.
5. Cambia `AUTH_PROVEEDOR=google` y reinicia.

## 5. Variables de entorno

Todas están documentadas en `.env.example`. Las que no pueden faltar:

| Variable | Para qué |
|---|---|
| `MONGO_URI` | Cadena de conexión de Atlas |
| `AUTH_JWT_SECRET` | Firma del JWT propio. Mínimo 32 caracteres o la API no arranca |
| `GOOGLE_CLIENT_IDS` | Client IDs válidos como `aud`, sólo con `AUTH_PROVEEDOR=google` |

## 6. Endpoints

Prefijo: `/caracol/api/v1`.

| Método | Ruta | Protegido | Qué hace |
|---|---|---|---|
| POST | `/auth/google` | no | Verifica el `id_token`, crea o actualiza el usuario, devuelve tokens |
| POST | `/auth/refresh` | no | Rota el refresh token y emite un access token nuevo |
| POST | `/auth/logout` | no | Revoca la sesión |
| GET | `/habitos/catalogo` | sí | Iconos, colores y límites |
| GET | `/habitos` | sí | Hábitos activos del usuario |
| POST | `/habitos/onboarding` | sí | 2 obligatorios + hasta 5 opcionales, una sola vez |
| POST | `/habitos` | sí | Crea un opcional |
| PATCH | `/habitos/:habitoId` | sí | Renombra / cambia icono y color |
| POST | `/habitos/:habitoId/archivar` | sí | Archiva (los obligatorios del mes en curso, no) |
| PUT | `/registros` | sí | Marca un día en verde o rojo. Idempotente |
| DELETE | `/registros` | sí | Limpia la marca de un día |
| GET | `/registros/mes?habitoId=&mes=` | sí | Mes completo para pintar la espiral |
| GET | `/perfil` | sí | Perfil + emblemas |
| PATCH | `/perfil` | sí | Nombre y foto |
| GET | `/cierre-mes` | sí | ¿Toca renovar obligatorios? Con el resultado del mes que terminó |
| POST | `/cierre-mes` | sí | Conservar/archivar los vencidos y elegir los 2 nuevos |

Los errores de negocio viajan con estado 200 y cuerpo `{ code, message }`, igual que en la plantilla
DIyS. Los de autenticación sí son 401 reales, emitidos por el `AuthGuard`.

## 7. Decisiones de seguridad

- El `id_token` de Google se verifica **en el servidor** (firma, emisor, expiración y `aud` contra
  nuestros client IDs). El cliente nunca es fuente de verdad de la identidad.
- Access token JWT HS256 de 60 minutos. Refresh token opaco de 32 bytes, guardado **sólo como hash
  SHA-256**, rotado en cada uso; si se presenta uno ya rotado se revocan todas las sesiones del usuario.
- El `usuarioId` sale siempre del token y nunca del body. Cada consulta y cada escritura lo llevan en el
  filtro, así que un usuario no puede tocar los datos de otro ni conociendo el id.
- `ValidationPipe` con `whitelist` y `forbidNonWhitelisted`, `helmet`, `ThrottlerGuard` global y un
  límite más estrecho en `/auth/*`.
- Rachas y emblemas se calculan en el servidor: no se pueden falsificar desde el teléfono.
- Atlas cifra en reposo y exige TLS. En producción la API debe ir por HTTPS.

## 8. Comandos

```bash
npm run start:dev     # desarrollo con recarga
npm run build         # compila a dist/
npm run start:prod    # ejecuta dist/main
npm test              # todas las pruebas (unitarias + e2e)
npm run test:unit     # solo unitarias
npm run test:e2e      # solo e2e, contra una MongoDB en memoria
npm run lint          # ESLint (el formato lo manda ARQUITECTURA.md 2.1, no Prettier)
npm run diagnostico   # estado de la configuracion, sin imprimir secretos
```

## 9. Despliegue

```bash
docker build -t caracol-api .
docker run --env-file .env -p 5001:5001 caracol-api
```

En **Render**: *New → Web Service* → conecta el repositorio → *Docker* → agrega las variables de
entorno del `.env` (menos `APP_PORT`, que Render inyecta) y pon `APP_ENV=prod` y
`AUTH_PROVEEDOR=google`. Render entrega HTTPS con certificado. Después agrega la IP saliente de Render
en *Network Access* de Atlas.

## 10. Qué compartir cuando tengas las credenciales

**Nunca pegues `MONGO_URI` ni `AUTH_JWT_SECRET` en un chat, un issue o una captura.** La URI lleva
dentro la contraseña de la base y el secreto del JWT es la llave con la que se firman todas las
sesiones: quien los vea puede leer tus datos y hacerse pasar por cualquier usuario. Esos dos valores
van únicamente a tu `.env` local, que está en `.gitignore`.

Para pedir ayuda hay un reporte que dice el estado de todo **sin imprimir ningún secreto**:

```bash
cd habitos-api
npm run diagnostico
```

```
Caracol API - diagnostico

  node                            v22.12.0
  APP_ENV                         dev
  APP_PORT                        5001

MongoDB
  ok   MONGO_URI                    mongodb+srv://***:***@cluster0.ab1cd.mongodb.net
       MONGO_DATABASE             caracol
  ok   conexion                   responde; 5 colecciones
       colecciones                usuarios, habitos, registros, emblemas, sesiones

Autenticacion
       AUTH_PROVEEDOR             google
  ok   AUTH_JWT_SECRET            definida (64 caracteres)
  ok   GOOGLE_CLIENT_IDS          3 client ID(s)
       - 1234567890-abc.apps.googleusercontent.com
       ...
```

De la app hay uno equivalente: `cd habitos-app && npm run diagnostico`.

### Pasos

1. Crea el cluster de Atlas (sección 3) y el proyecto de Google Cloud (sección 4).
2. Llena tu `.env` en `habitos-api` y el `.env` de `habitos-app`.
3. Corre los dos diagnósticos.
4. Comparte **la salida de los diagnósticos**, tal cual. Ya viene enmascarada: la URI aparece sin
   usuario ni contraseña y de los secretos sólo se dice si están definidos y cuánto miden.

Además de eso se puede compartir sin riesgo:

| Sí | No |
|---|---|
| Los client IDs de OAuth (viajan dentro de la app, son públicos por diseño) | `MONGO_URI` completa |
| El nombre y la región del cluster | La contraseña del usuario de Atlas |
| Mensajes de error completos, siempre que no traigan la URI dentro | `AUTH_JWT_SECRET` |
| Capturas de Atlas o de Google Cloud con la contraseña tapada | Cualquier `accessToken` o `refreshToken` |

Si un error trae la URI dentro, tápala antes de pegarlo:

```bash
npm run start:dev 2>&1 | sed -E 's#(mongodb\+srv://)[^@]+@#\1***:***@#g'
```

### Si se te escapó un secreto

No hay que entrar en pánico, pero sí rotarlo el mismo día:

- **Contraseña de Atlas**: *Database Access* → *Edit* en el usuario → *Edit Password* → actualiza
  `MONGO_URI` en tu `.env`.
- **`AUTH_JWT_SECRET`**: genera uno nuevo con el comando de la sección 2. Cierra todas las sesiones
  abiertas, que es justo lo que se busca; los usuarios vuelven a entrar con Google.

## 11. Estructura

```
src/
├── shared/           # capas comunes: interfaces, excepciones, base Mongo, config
├── auth/             # login con Google, sesiones, guard
├── perfil/           # dueña de la colección usuarios fuera del login
├── habitos/          # catálogo, onboarding, altas y bajas
├── registros/        # marcado diario, rachas, emblemas
└── cierreMes/        # renovación mensual de los obligatorios
```

Cada feature repite las cuatro capas `dominio / aplicacion / infraestructura / presentacion` con las
reglas de dependencia de `ARQUITECTURA.md §8`.
