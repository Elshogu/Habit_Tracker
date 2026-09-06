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
