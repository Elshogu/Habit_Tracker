# Caracol (app)

Aplicación móvil del habit tracker **Caracol**, hecha en Expo con la arquitectura feature-based de
`UAEH/App_horarios` (`diys-template-api/ARQUITECTURA_FRONTEND.md`).

- Login con Google, sin contraseñas.
- Espiral mensual animada: cada día es un cuadrito que se rellena de verde o rojo.
- 2 hábitos obligatorios que se renuevan cada mes y hasta 5 opcionales.
- Perfil con foto, nombre y vitrina de emblemas por racha.

---

## 1. Arrancar

```bash
npm install
cp .env.example .env
```

En `.env` pon la IP de tu máquina en la red local (no `localhost`: el teléfono no comparte el
`localhost` de la computadora).

```bash
ip addr | grep "inet 192"        # Linux
```

```bash
EXPO_PUBLIC_CARACOL_API_URL=http://192.168.1.42:5001/caracol/api/v1
```

Levanta primero la API (`../habitos-api`, `npm run start:dev`) y después:

```bash
npx expo start -c
```

Escanea el QR con **Expo Go**. El teléfono y la computadora tienen que estar en la misma red WiFi.

Sin client IDs de Google configurados, la pantalla de login ofrece **entrar en modo demo**, que pide
una sesión de prueba al backend (requiere `AUTH_PROVEEDOR=demo` en la API). Es la manera de recorrer
toda la aplicación antes de tener credenciales.

## 2. Google en Expo Go

1. Sigue la sección 4 del README de `habitos-api` para crear los tres client IDs.
2. En el client ID de tipo **Web**, agrega como *Authorized redirect URI*:
   `https://auth.expo.io/@tu-usuario-expo/caracol`
3. Copia los client IDs a `.env` (`EXPO_PUBLIC_GOOGLE_CLIENT_ID_WEB`, `..._ANDROID`, `..._IOS`) y
   reinicia con `npx expo start -c`.

Las variables `EXPO_PUBLIC_*` quedan visibles dentro del bundle. Ahí no van secretos: los client IDs
de OAuth son públicos por diseño y quien valida el token es el backend.

## 3. Revisar la configuración

```bash
npm run diagnostico
```

Dice si el `.env` está completo, si la API contesta y avisa si dejaste `localhost` en la URL (que no
funciona desde el teléfono) mostrándote las IPs de tu máquina. La salida no contiene secretos: los
client IDs de OAuth son públicos y no se imprime ningún token, así que se puede compartir tal cual
para pedir ayuda.

## 4. Pantallas

| Pantalla | Qué hace |
|---|---|
| Splash | La concha del caracol se dibuja sola mientras se restaura la sesión guardada |
| Login | Un botón: continuar con Google (o entrar en modo demo) |
| Onboarding | Paso 1: los 2 obligatorios. Paso 2: hasta 5 opcionales |
| Inicio | La espiral del mes. Swipe horizontal para cambiar de hábito, flechas para cambiar de mes |
| Perfil | Foto, nombre, emblemas y edición/archivado de hábitos |
| Cierre de mes | Aparece cuando cambia el mes: qué hacer con los obligatorios vencidos y cuáles son los 2 nuevos |

## 5. La espiral

`src/utilities/espiral.ts` calcula una espiral de Arquímedes (`r = r0 + b·θ`) y reparte los días del
mes sobre ella: el día 1 en el centro, el último por fuera. De cada día devuelve posición, radio y
**ángulo de la tangente**, que es lo que hace que el cuadrito se incline siguiendo la curva en vez de
quedar recto.

La misma función dibuja la concha del logotipo, así que el símbolo de la marca y el tracker son
literalmente la misma figura.

`src/pages/Inicio/components/DiaCuadrito.tsx` anima cada día: el color interpola entre vacío, verde y
rojo, la escala rebota al marcar, el día de hoy pulsa en bucle. Todo con Reanimated en el hilo de UI,
así que la animación no se traba aunque JavaScript esté ocupado.

## 6. Estructura

```
src/
├── adapters/           # DTO del backend -> modelo de la UI (funciones puras)
├── components/         # componentes compartidos por varias pantallas
├── contexts/           # Auth.context: estado de sesión
├── hooks/              # hooks globales (useAuth, animación de arranque)
├── interceptors/       # Bearer, refresh en 401 y reintento
├── models/             # tipos de dominio compartidos
├── navigation/         # stack; el árbol cambia según el estado de sesión
├── services/           # llamadas HTTP, una función por endpoint
├── styled-components/  # tema y estilos globales
├── utilities/          # fechas locales, geometría de la espiral, texto
└── pages/<Feature>/    # cada pantalla con sus 7 capas
    ├── components/
    ├── hooks/
    ├── models/
    └── styled-components/
```

Reglas que se respetan (ARQUITECTURA_FRONTEND §7): `services/` sólo HTTP y devuelve crudo,
`adapters/` funciones puras, `hooks/` orquesta y no importa componentes, `components/` sólo JSX,
`styled-components/` sin lógica de negocio.

## 7. Seguridad en el teléfono

- Los tokens viven en `expo-secure-store` (Keychain / Keystore), nunca en `AsyncStorage`.
- El access token dura 60 minutos; el interceptor lo refresca solo al recibir un 401 y reintenta la
  petición una vez.
- Sólo un refresco a la vez: si tres pantallas reciben 401 juntas, dos esperan el resultado de la
  primera. El backend rota el refresh token en cada uso y presentar uno ya rotado revoca la sesión
  entera, así que refrescar en paralelo sacaría al usuario.
- Si el refresco falla, el interceptor avisa al contexto de sesión y la app vuelve al login.

## 8. Comandos

```bash
npx expo start -c        # desarrollo, limpiando la caché de Metro
npm run typecheck        # tsc --noEmit
npm run lint             # ESLint sin warnings permitidos
npm run diagnostico      # revisa el .env y si el telefono alcanzara la API
npx expo export --platform android   # verifica que el bundle compila
```
