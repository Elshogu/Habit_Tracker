# Reglas de commits

Normas acordadas para este repositorio. Aplican a los dos proyectos:
`habitos-api` y `habitos-app`.

## 1. Formato del mensaje

Una sola línea. Sin cuerpo.

```
TITULO EN MAYUSCULAS - alpha X.Y.Z
```

Ejemplos reales del historial:

```
AGREGADO SISTEMA DE AMIGOS - alpha 1.4.0
NO SE PUEDE MARCAR EN UN HABITO ARCHIVADO - alpha 1.6.4
```

Reglas del título:

- En mayúsculas, directo, sin prefijos de tipo (`feat:`, `fix:`).
- Describe **qué cambió**, no cómo ni por qué.
- Sin acentos ni eñes: el historial se lee en terminales y clientes que no
  siempre respetan la codificación.
- La explicación larga no va aquí. Va en la conversación o en los comentarios
  del código, que es donde se lee.

## 2. Numerado de versión

`MAYOR.MENOR.PARCHE`. Sube **el primero que aplique** y los de su derecha
vuelven a cero.

La pregunta que lo decide: *¿qué le pasa a una app ya instalada apuntando a la
API nueva?*

| Situación | Qué sube | Ejemplo |
|---|---|---|
| Sigue igual, sin novedades para el usuario | **parche** | arreglar un fallo, optimizar, limpiar comentarios |
| Sigue funcionando, hay algo nuevo | **menor** | sistema de amigos, meta privada, vista de archivados |
| Se rompe | **mayor** | quitar un campo que la app lee, renombrar una ruta, cambiar un documento sin migración |

Los arreglos de seguridad son **parche**, salvo que rompan compatibilidad.

## 3. Etapa

El prefijo marca la etapa del producto. El numerado no se reinicia al cambiar.

```
alpha 1.7.0   ->   beta 1.7.0   ->   1.7.0
```

Se pasa de etapa **solo cuando yo lo diga**, nunca por iniciativa propia.

## 4. Autoría

Los commits van **únicamente** a nombre de `elshogu`.

Prohibido añadir:

- `Co-Authored-By:` de cualquier clase
- Enlaces de sesión o de herramientas
- `Generated with ...` u otras firmas

## 5. Agrupación

Un commit por tema. No se mezclan cosas que no comparten motivo.

Cuando un archivo toca dos temas a la vez y no se puede partir, va entero en el
commit del tema principal, y se avisa en la conversación de qué se coló.

## 6. Fechas

**No se tocan.** Cada commit se queda con la fecha y la hora reales del momento
en que se hizo.

Nada de `GIT_AUTHOR_DATE` ni `GIT_COMMITTER_DATE` por iniciativa propia: el
historial tiene que reflejar cuándo pasaron las cosas de verdad.

Solo se reparten en fechas distintas si se pide expresamente y para esa tanda
concreta.

## 7. Subida

Se empuja **por partes**, un commit a la vez, no toda la tanda de golpe.

## 8. Reescritura de historial

Solo con permiso explícito, nunca por iniciativa propia.

Antes de cualquier `filter-branch` o `rebase`:

1. Crear una rama de respaldo apuntando al estado actual.
2. Reescribir.
3. Verificar que el contenido **no cambió**, con `git diff --quiet` y
   comparando el hash del árbol raíz. Nunca con `[ -z "$(git diff ...)" ]`: si
   el comando falla devuelve vacío y da un falso positivo.
4. Empujar con `--force-with-lease`, nunca con `--force` a secas.

Si el repo está clonado en otra máquina, después de una reescritura ahí toca
`git fetch origin && git reset --hard origin/main`. Un `git pull` intentaría
fusionar los dos historiales.

## 9. Qué no se commitea

- Archivos `.env`. Están en `.gitignore` y nunca se versionan.
- Artefactos sueltos que no pertenecen a ninguno de los dos proyectos.
- Cambios sin verificar: antes de commitear, `tsc --noEmit` y el lint tienen
  que estar limpios, y las pruebas en verde.

## 10. Base de datos

No se borra nada de la base sin enseñar antes la lista exacta de lo que va a
caer y esperar aprobación. Los borrados se hacen por identificador exacto,
nunca por patrón.
