# Caracol

Habit tracker móvil. Dos hábitos obligatorios que se renuevan cada mes, hasta cinco opcionales, y un
calendario en espiral donde cada día se rellena de verde o de rojo.

```
Metas/
├── habitos-api/   API NestJS + MongoDB Atlas   
└── habitos-app/   App Expo + React Native      
```

## Arrancar los dos

```bash
# 1. API
cd habitos-api
npm install
cp .env.example .env       # pon MONGO_URI y genera AUTH_JWT_SECRET
npm run start:dev          # http://localhost:5001

# 2. App
cd ../habitos-app
npm install
cp .env.example .env       # pon la IP de tu maquina, no localhost
npx expo start -c          # escanea el QR con Expo Go
```

Con `AUTH_PROVEEDOR=demo` en la API se puede recorrer toda la aplicación sin credenciales de Google
Cloud. Los detalles de Atlas y de Google Cloud están en `habitos-api/README.md`.

## Qué hace cada parte

| | |
|---|---|
| **Identidad** | Google OAuth. La app consigue un `id_token`, el backend lo verifica contra las llaves de Google y emite su propio JWT. No se guarda ninguna contraseña |
| **Datos** | MongoDB Atlas. Cinco colecciones: usuarios, habitos, registros, emblemas y sesiones |
| **Reglas** | 7 hábitos activos como máximo, 2 obligatorios por mes, un registro por día y hábito |
| **Rachas** | Se calculan en el servidor, dentro del caso de uso que marca el día: no se pueden falsificar desde el teléfono |
| **Cierre de mes** | Al cambiar el mes la app pide decidir, uno por uno, si los obligatorios vencidos se conservan como opcionales o se archivan, y pide dos nuevos |

## Qué compartir conmigo cuando tengas las credenciales

Los dos proyectos traen un reporte de estado que **no imprime secretos**:

```bash
cd habitos-api && npm run diagnostico
cd habitos-app && npm run diagnostico
```

Pega esa salida tal cual. Dice si cada variable está definida, si Mongo conecta, qué colecciones
existen y si el teléfono va a alcanzar la API, con la URI enmascarada (`mongodb+srv://***:***@host`)
y de los secretos sólo el largo.

**Lo que nunca hay que pegar en un chat**: `MONGO_URI` completa, la contraseña del usuario de Atlas,
`AUTH_JWT_SECRET`, ni ningún `accessToken` o `refreshToken`. Esos valores viven sólo en tu `.env`
local, que está en `.gitignore`. Los client IDs de OAuth sí son públicos y se pueden compartir.

El detalle, incluido qué hacer si un secreto se escapa, está en la sección 10 de
`habitos-api/README.md`.

## Verificación

```bash
cd habitos-api  && npm run lint && npm run build && npm test
cd habitos-app  && npm run typecheck && npm run lint && npx expo export --platform android
```

Las pruebas e2e levantan la API completa contra una MongoDB en memoria y recorren login, onboarding,
marcado idempotente, rechazo de días futuros, aislamiento entre usuarios y rotación de refresh token.
