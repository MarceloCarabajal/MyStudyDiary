# Plan de implementación 001 — Mapa de calor de estudio

Plan técnico derivado de `specs/001-heat-map/spec.md` y subordinado a `docs/constitution.md`. No se implementa nada hasta aprobar la creación de los archivos nuevos marcados abajo (regla de AGENTS).

## Archivos creados o modificados

| Archivo | Acción | Responsabilidad | RF cubiertos |
| --- | --- | --- | --- |
| `logica.js` | **Crear** (aprobado) | Cálculos puros sin DOM ni almacenamiento: fechas locales, validación de sesiones, totales por día, niveles y construcción de la ventana del mapa. Todas las funciones que dependen del día reciben `today` (`AAAA-MM-DD` local) como parámetro. Expone las funciones en `globalThis.StudyDiaryLogic` para el navegador y en `module.exports` para Node. | RF-1, RF-2, RF-3, RF-4 (formato de fecha), RF-5 (cálculo sin estado), RF-6 |
| `index.html` | Modificar | Añadir el bloque de solo lectura del mapa entre la racha y el formulario: título, contenedor de la rejilla, texto de detalle y leyenda de los cuatro niveles. Carga `logica.js` con `<script src="logica.js" defer>` antes de `app.js`. | RF-4, RF-5 |
| `styles.css` | Modificar | Rejilla de 12 columnas × 7 filas adaptable sin desplazamiento horizontal; colores y marcas no cromáticas por nivel (`::after`); estilo de casillas futuras vacías y de la leyenda. | RF-1, RF-3, RF-4, RF-5 (integración visual) |
| `app.js` | Modificar | Conserva carga/guardado de sesiones, `render()` y el formulario. Traslada los cálculos existentes a `logica.js` (pasando `today()` como argumento, sin cambiar sus reglas) y añade `renderHeatMap()` y la delegación de eventos de consulta. No escribe estilos. | RF-1, RF-4, RF-5, RF-6 (conservación de datos) |
| `tests/logica.test.js` | **Crear** (requiere aprobación) | Pruebas automatizadas de las funciones puras con `node:test` y `node:assert/strict`, sin paquetes ni servidor. | RF-1, RF-2, RF-3, RF-4 (formato), RF-5 (inmutabilidad), RF-6 |

Nota sobre la constitución: el principio 5 exige conservar la clave y el formato `diarioDeEstudio.sesiones`; no se modifica ningún dato guardado, solo se lee. El principio 6 rige los nombres de funciones en inglés y los textos visibles y esta documentación en español.

## Funciones puras de lógica (`logica.js`)

Todas reciben `today` cuando dependen del día actual, no acceden a `document` ni al almacenamiento y no mutan sus argumentos. `[RF]` indica qué requisito cubren.

| Función | Entrada | Salida | RF |
| --- | --- | --- | --- |
| `formatLocalDate(date)` | `Date` local | `AAAA-MM-DD` con `getFullYear/getMonth/getDate` | RF-1, RF-5 |
| `parseLocalDate(text)` | texto | `{ year, month, day }` o `null` si el formato no es `AAAA-MM-DD` o la fecha no existe en el calendario local (rechaza `2026-02-30`) | RF-1, RF-6 |
| `formatDisplayDate(text)` | `AAAA-MM-DD` | `dd/mm/aaaa` | RF-4 |
| `addDays(text, days)` | `AAAA-MM-DD`, entero | `AAAA-MM-DD` vía `new Date(year, month - 1, day + days)` | RF-1 |
| `startOfWeek(text)` | `AAAA-MM-DD` | lunes local de esa semana, usando `(date.getDay() + 6) % 7` | RF-1 |
| `parseMinutes(value)` | número o texto | entero positivo o `null`; acepta números enteros finitos > 0 y texto `/^[1-9]\d*$/` | RF-2, RF-6 |
| `isSessionValidForMap(session, today)` | sesión, `today` | booleano: fecha existente y `<= today`, y `parseMinutes` no nulo | RF-1, RF-6 |
| `minutesLevel(minutes)` | entero ≥ 0 | `0` (0), `1` (1–29), `2` (30–59), `3` (≥ 60) | RF-3 |
| `getHeatMapWindow(today)` | `today` | 84 celdas `{ date, week, weekday, isFuture }`, 12 semanas × 7 días | RF-1 |
| `sumMinutesByDate(sessions, today)` | sesiones, `today` | mapa `fecha → total` de minutos de sesiones válidas | RF-2, RF-6 |
| `buildHeatMap(sessions, today)` | sesiones, `today` | 84 celdas `{ date, week, weekday, isFuture, minutes, level }` | RF-1, RF-2, RF-3, RF-4, RF-5 |
| `calculateStreak(sessions, today)` | sesiones, `today` | racha actual (traslado de `calcularRacha`, sin cambio de reglas) | RF-5 (sin regresión) |
| `calculateBestStreak(sessions, today)` | sesiones, `today` | mejor racha (traslado de `calcularMejorRacha`) | RF-5 (sin regresión) |
| `calculateWeekMinutes(sessions, today)` | sesiones, `today` | minutos de la semana local (traslado de `calcularMinutosSemana`) | RF-5 (sin regresión) |
| `calculateMonthDays(sessions, today)` | sesiones, `today` | días únicos del mes natural (traslado de `calcularDiasMes`) | RF-5 (sin regresión) |

`app.js` reutiliza `formatDisplayDate`; `insertSorted`, `loadSessions`, `saveSessions` y `showError` permanecen en `app.js` por tocar almacenamiento o estado de la interfaz. Todos los identificadores del código están en inglés; la clave de `localStorage` y los campos `{ fecha, tema, minutos }` se mantienen intactos por compatibilidad. [RF-5, RF-6]

## Algoritmo del mapa en pseudocódigo

`[RF-1, RF-2, RF-3, RF-4, RF-5, RF-6]`

```text
FUNCIÓN getHeatMapWindow(today):
  lunesActual ← startOfWeek(today)
  inicio ← addDays(lunesActual, -77)        // 11 semanas completas antes de la actual
  celdas ← []
  PARA semana DE 0 HASTA 11:
    PARA dia DE 0 HASTA 6:                  // 0 = lunes, 6 = domingo
      fecha ← addDays(inicio, semana * 7 + dia)
      celdas.AÑADIR({ date: fecha, week: semana, weekday: dia,
                      isFuture: fecha > today })
  DEVUELVER celdas                          // 84 celdas, 12 columnas

FUNCIÓN sumMinutesByDate(sessions, today):
  totales ← {}
  PARA CADA sesión EN sessions:
    SI isSessionValidForMap(sesión, today):
      fecha ← sesión.fecha
      totales[fecha] ← (totales[fecha] o 0) + parseMinutes(sesión.minutos)
  DEVUELVER totales                         // sesiones inválidas/futuras se omiten sin borrarlas

FUNCIÓN buildHeatMap(sessions, today):
  totales ← sumMinutesByDate(sessions, today)
  celdas ← getHeatMapWindow(today)
  PARA CADA celda EN celdas:
    SI celda.isFuture:
      celda.minutes ← null
      celda.level ← null                    // casilla vacía, sin nivel ni detalle
    SINO:
      celda.minutes ← totales[celda.date] o 0
      celda.level ← minutesLevel(celda.minutes)
  DEVUELVER celdas                          // no muta sessions
```

Propiedades verificables: primero lunes de la semana 11 anterior, último domingo de la semana en curso; `isFuture` solo en los días posteriores a `today` de la última columna; el nivel de un día depende únicamente de su propio total; las sesiones excluidas permanecen intactas en `sessions`. [RF-1, RF-2, RF-3, RF-5, RF-6]

## Cómo se pinta en la interfaz

**Estructura (`index.html`)** `[RF-4, RF-5]`:

- `<section class="bloque mapa" aria-labelledby="titulo-mapa">` situado justo después de la sección `.racha` y antes de «Nueva sesión», visible siempre.
- `<h2 id="titulo-mapa">Mapa de estudio</h2>`.
- `<div id="heat-map" class="heat-map" role="group" aria-label="Días estudiados en las últimas doce semanas"></div>`: 12 columnas semanales, cada una con 7 casillas en orden lunes → domingo.
- `<p id="map-detail" class="map-detail" aria-live="polite"></p>` con el texto `dd/mm/aaaa: X min` del día consultado; vacío al salir.
- `<ul class="map-legend">` con cuatro elementos: «Sin estudio: 0 min», «Bajo: 1–29 min», «Medio: 30–59 min», «Intenso: 60 min o más», cada uno con su muestra visual del nivel.

**Pintado (`app.js`)** `[RF-1, RF-2, RF-3, RF-4, RF-5, RF-6]`:

- `renderHeatMap(currentSessions, todayText)` llama a `buildHeatMap`, vacía `#heat-map` y crea 12 contenedores `.map-week` en orden cronológico; dentro de cada uno, 7 casillas en orden `weekday` 0 → 6, de modo que el orden del DOM y del foco de teclado es cronológico.
- Casilla futura (`isFuture: true`): `<span class="map-day future-day" aria-hidden="true">`, vacía, sin `tabindex`, sin `aria-label`, sin atributos de dato. No cuenta como día sin estudio. [RF-1, RF-4]
- Casilla con nivel: `<span class="map-day level-N" tabindex="0" role="img" aria-label="dd/mm/aaaa: X min" data-date="..." data-minutes="...">`, donde `N` es `level` (0–3). `app.js` asigna solo clases, atributos y texto; ningún estilo. [RF-3, RF-4, RF-5]
- Delegación de eventos en `#heat-map`: `mouseover`, `focusin` y `click` (cubre el toque en pantalla táctil) leen `data-date` y `data-minutes` y escriben `#map-detail` con `formatDisplayDate` + `": " + minutes + " min"`; `mouseleave` del contenedor limpia el texto, y al desenfocar una casilla se limpia si el foco sale del mapa. Las casillas futuras no disparan detalle. [RF-4]
- `render()` llama a `renderHeatMap(sessions, today())` junto a los cálculos existentes; se ejecuta al abrir y tras cada envío del formulario. Sin temporizadores ni estado propio del mapa. [RF-5]

**Estilos (`styles.css`)** `[RF-1, RF-3, RF-4, RF-5]`:

- `.heat-map`: `display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 4px;` con `min-width: 0` para caber en 375 px sin desplazamiento horizontal; cada casilla mantiene proporción cuadrada (`aspect-ratio: 1`).
- Cada `.level-N` define color de relleno y una marca no cromática estable mediante `::after` (`level-0`: `○`; `level-1`: `·`; `level-2`: `•`; `level-3`: `●`), legible en alto contraste e impresión. La leyenda reutiliza las mismas clases.
- `.future-day`: sin relleno, sin borde de nivel y sin foco visible; `.map-day:focus-visible`: contorno visible con el color de la identidad del cuaderno.
- Paleta ya definida en `:root` (azul de lomo `#1f4be8` como base de la escala, líneas `#c3d1e2`, hoja `#f8fafc`), sin fuentes ni librerías nuevas.

## Decisiones técnicas justificadas y alternativas descartadas

| Decisión | Justificación | Alternativa descartada | RF |
| --- | --- | --- | --- |
| `logica.js` como script clásico con `globalThis.StudyDiaryLogic` y `module.exports` condicional | Permite `file://` con doble clic (principio 1) y `require('../logica.js')` en `node --test` sin paquetes (principio 4), con una frontera explícita entre cálculo e interfaz (principio 3). | Módulos ES (`type="module"`): bloqueados por CORS en `file://`, exigirían servidor. | RF-1 a RF-6 |
| Archivo propio `logica.js` en lugar de cálculos dentro de `app.js` | La separación entre lógica e interfaz queda visible y los tests cargan solo cálculos, sin arrancar DOM. Requiere aprobación previa por AGENTS. | Mantener todo en `app.js` con guarda `typeof document`: ahorra un archivo, pero mezcla responsabilidades y obliga a guardas de entorno poco didácticas. | RF-5 |
| Ventana desde `startOfWeek(today)` menos 77 días | Genera exactamente 12 columnas lunes–domingo, respetando meses, años bisiestos y cambios de año sin recalcular posiciones (principio 3). | Partir de las fechas de las sesiones y rellenar huecos: puede desalinear la semana en curso y omite días sin sesiones. | RF-1 |
| Umbrales fijos de 4 niveles | Estabilidad: añadir una sesión larga no cambia el color de días anteriores (RF-3); coincide con la spec. | Escala relativa al máximo del usuario: reescalaría el historial entero y contradice RF-3. | RF-3 |
| Casillas con nivel como `span` enfocable (`tabindex="0"`, `role="img"`, `aria-label`) + detalle en `aria-live` | Mapa de solo lectura, orden de foco cronológico, fecha y minutos accesibles con teclado, cursor y toque. | `<button>` por día (sugiere editar, fuera de alcance) o `<canvas>` (sin foco ni lectura accesible). | RF-4, RF-5 |
| Marca no cromática en `::after` por nivel | Distingue los cuatro niveles en impresión, alto contraste o sin percepción de color sin añadir nodos al DOM. | Solo variación de tono de una paleta: incumple RF-4. | RF-4 |
| Un único punto de actualización en `render()` | Recalcula desde `sessions` + `today()` al abrir y al registrar; sin estado guardado del mapa ni temporizadores. | Reloj/intervalo que vigila el medianoche: añade estado y complejidad sin cobertura en la spec. | RF-5 |
| Días futuros sin foco ni texto | Casillas vacías que no se cuentan como días sin estudio ni ofrecen detalle. | Pintarlos como «0 min» o «sin datos»: los equipararía a días sin estudio y contradice RF-1 y RF-4. | RF-1, RF-4 |

## Estrategia de tests (`node --test`)

Solo `node:test` y `node:assert/strict` (módulos integrados, principio 4). El archivo `tests/logica.test.js` importa `logica.js` y usa `today` fijo, por ejemplo `"2026-12-27"`; no hay mocks de DOM ni de almacenamiento. Puerta: estar en rojo impide avanzar a la verificación de interfaz.

| Bloque de pruebas | Casos | RF |
| --- | --- | --- |
| Ventana y fechas | `getHeatMapWindow("2026-12-27")` → 84 celdas, 12 semanas, primera celda lunes `2026-10-05`, última domingo `2026-12-27`, ninguna futura; con `today = "2026-12-23"` jueves–domingo finales son `isFuture: true`; cruce de año (`"2027-01-03"`) y bisiesto (`"2024-02-29"`); `parseLocalDate("2026-02-30") === null`; `addDays` y `startOfWeek` en domingo (`getDay() === 0`) | RF-1 |
| Agregación | Varias sesiones válidas el mismo día se suman; día sin sesiones → `minutes: 0, level: 0`; mezcla de válidas e inválidas suma solo las válidas | RF-2 |
| Niveles | Límites exactos: 0 → 0, 1 → 1, 29 → 1, 30 → 2, 59 → 2, 60 → 3, 500 → 3; añadir sesión en un día no altera el `level` de los demás días de la misma ventana | RF-3 |
| Formato de fecha | `formatDisplayDate("2026-12-27") === "27/12/2026"` (el resto de RF-4 se verifica en interfaz) | RF-4 |
| Inmutabilidad y estado | `buildHeatMap` devuelve 84 celdas con sesiones vacías y no modifica el array de entrada (comparación con copia profunda); las celdas futuras tienen `minutes: null, level: null` | RF-1, RF-5 |
| Datos no válidos | Excluye sin lanzar excepciones: fecha futura, `2026-02-30`, `2026-13-01`, `null`, minutos `0`, `-5`, `12.5`, `"abc"`, `""`, `"30 min"`, `NaN`, `Infinity`; acepta `"30"` como 30 sin mutar la sesión | RF-6 |

Verificación posterior en Chrome DevTools MCP sobre `file://` (según AGENTS): abrir `index.html`, registrar sesiones, comprobar racha y totales sin regresión, actualización inmediata del mapa, detalle con cursor/teclado/toque, leyenda y contraste sin color, consola sin errores y vista móvil de 375 px sin desplazamiento horizontal. [RF-1 a RF-6]

## Cumplimiento de la constitución

1. **Simplicidad primero**: HTML/CSS/JS puros, script clásico, sin dependencias ni build; funciona por `file://`.
2. **La spec manda**: sin decisiones abiertas en `specs/001-heat-map/spec.md`; cada RF aparece marcado en este plan.
3. **Lógica separada de interfaz**: todos los cálculos en `logica.js`, puros y con `today` como parámetro; `app.js` solo lee, pinta y escucha eventos.
4. **Tests como puerta**: `tests/logica.test.js` con `node --test`, sin instalar paquetes; rojo bloquea el avance.
5. **Datos del usuario sagrados**: sin cambios de clave ni formato, fechas locales, ninguna sesión se borra ni modifica.
6. **Idioma**: identificadores en inglés; textos visibles y documentación en español; sin comentarios en el código.
