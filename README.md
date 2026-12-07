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

## Verificación

```bash
cd habitos-api  && npm run lint && npm run build && npm test
cd habitos-app  && npm run typecheck && npm run lint && npx expo export --platform android
```

Las pruebas e2e levantan la API completa contra una MongoDB en memoria y recorren login, onboarding,
marcado idempotente, rechazo de días futuros, aislamiento entre usuarios y rotación de refresh token.
