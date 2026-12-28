# Tareas 001 — Mapa de calor de estudio

Tareas pequeñas en orden de dependencia. Ninguna tarea avanza con `node --test` en rojo (principio 4 de la constitución). Cada tarea se marca con `[x]` solo al cumplir su línea «Hecho cuando:».

- [x] **1. Aprobar archivos nuevos** — RF-1 a RF-6 (gobernanza)
  Autorizar la creación de `logica.js` y `tests/logica.test.js` según la regla de AGENTS antes de escribir cualquier archivo nuevo.
  Hecho cuando: el usuario ha dado permiso explícito para ambos archivos y no se ha creado ninguno antes de este paso.

- [x] **2. Crear `logica.js` con utilidades de fecha local** — RF-1, RF-4, RF-5
  Implementar `formatLocalDate`, `parseLocalDate`, `addDays`, `startOfWeek` y `formatDisplayDate`, con fecha local (`new Date(year, month - 1, day)` y `getFullYear/getMonth/getDate`), y exponer las funciones en `globalThis.StudyDiaryLogic` y `module.exports`.
  Hecho cuando: `node -e "const l = require('./logica.js'); console.log(l.startOfWeek('2026-12-27'), l.addDays(l.startOfWeek('2026-12-27'), -77), l.parseLocalDate('2026-02-30'))"` imprime `2026-12-21 2026-10-05 null`, y el archivo no contiene `toISOString` ni `new Date("AAAA-MM-DD")`.

- [x] **3. Probar las utilidades de fecha** — RF-1, RF-4
  Crear `tests/logica.test.js` con `node:test` y `node:assert/strict` para `startOfWeek` en domingo, `addDays`, `parseLocalDate` (válida, mal formada e inexistente), cruce de año, bisiesto y `formatDisplayDate`.
  Hecho cuando: `node --test` pasa sin fallos y cubre `formatDisplayDate("2026-12-27") === "27/12/2026"` y `parseLocalDate("2026-02-30") === null`.

- [x] **4. Añadir validación y niveles a `logica.js`** — RF-2, RF-3, RF-6
  Implementar `parseMinutes`, `isSessionValidForMap(session, today)` y `minutesLevel`, sin mutar entradas.
  Hecho cuando: `node -e` verifica `parseMinutes("30") === 30`, `parseMinutes(12.5) === null`, `minutesLevel(29) === 1`, `minutesLevel(30) === 2`, `minutesLevel(60) === 3`, y `isSessionValidForMap` rechaza fecha futura e inexistente.

- [x] **5. Probar validación y umbrales** — RF-2, RF-3, RF-6
  Ampliar `tests/logica.test.js` con los límites exactos (0, 1, 29, 30, 59, 60, 500) y las entradas inválidas (0, -5, 12.5, "abc", "", "30 min", `NaN`, `Infinity`, fechas futuras e imposibles), incluido el texto numérico «30».
  Hecho cuando: `node --test` pasa sin excepciones y confirma que «30» cuenta como 30 sin modificar la sesión.

- [x] **6. Añadir la ventana y el cálculo del mapa a `logica.js`** — RF-1, RF-2, RF-3, RF-5, RF-6
  Implementar `getHeatMapWindow(today)`, `sumMinutesByDate(sessions, today)` y `buildHeatMap(sessions, today)` según el pseudocódigo del plan.
  Hecho cuando: `buildHeatMap([], "2026-12-27")` devuelve 84 celdas de lunes `2026-10-05` a domingo `2026-12-27` con `minutes: 0, level: 0`, y `buildHeatMap([], "2026-12-23")` marca jueves a domingo finales con `isFuture: true, minutes: null, level: null`.

- [x] **7. Probar agregación, ventana e inmutabilidad** — RF-1, RF-2, RF-3, RF-5, RF-6
  Ampliar `tests/logica.test.js` con suma de varias sesiones válidas el mismo día, mezcla de válidas e inválidas, estabilidad de niveles de otros días y comparación del array de sesiones antes y después de `buildHeatMap`.
  Hecho cuando: `node --test` pasa y confirma que las sesiones excluidas no se modifican ni se eliminan.

- [x] **8. Trasladar los cálculos existentes y conectar `app.js`** — RF-5 (sin regresión)
  Mover a `logica.js` `calculateStreak`, `calculateBestStreak`, `calculateWeekMinutes` y `calculateMonthDays` con firma `(sessions, today)`, sin cambiar sus reglas, y actualizar sus llamadas en `app.js`.
  Hecho cuando: `node --test` sigue en verde y, en Chrome DevTools MCP sobre `file://`, tres sesiones consecutivas muestran racha 3, mejor racha 3, total semanal y días del mes correctos, sin errores en consola.

- [x] **9. Añadir el bloque del mapa en `index.html`** — RF-4, RF-5
  Insertar la sección de solo lectura entre `.streak` y «Nueva sesión» con `<h2>`, `#heat-map`, `#map-detail` (`aria-live="polite"`) y la leyenda de los cuatro niveles; cargar `logica.js` con `defer` antes de `app.js`.
  Hecho cuando: al abrir `index.html` el bloque «Mapa de estudio» aparece antes del formulario, con la leyenda visible y sin errores de carga en la consola.

- [x] **10. Estilizar rejilla, niveles y leyenda en `styles.css`** — RF-1, RF-3, RF-4, RF-5
  Definir la rejilla de 12 columnas × 7 filas, colores y marcas no cromáticas `.level-0` (`○`) a `.level-3` (`●`) con `::after`, casillas `.future-day` vacías, `:focus-visible` y estilos de la leyenda.
  Hecho cuando: en Chrome DevTools MCP a 375 px el mapa y la leyenda se leen sin desplazamiento horizontal (`document.documentElement.scrollWidth === 375`) y los cuatro niveles se distinguen con `forced-colors: active` o en escala de grises.

- [x] **11. Pintar el mapa desde `render()` en `app.js`** — RF-1, RF-2, RF-3, RF-4, RF-5, RF-6
  Implementar `renderHeatMap(currentSessions, todayText)`: 12 columnas y 7 casillas en orden cronológico; futuras sin `tabindex` ni `aria-label`; días con nivel como `span` con `tabindex="0"`, `role="img"`, `aria-label`, `data-date`, `data-minutes` y clase `level-N`, sin asignar estilos desde JS.
  Hecho cuando: sin sesiones hay 84 casillas con las futuras vacías y no enfocables, registrar una sesión cambia el nivel de su día al instante, y el Tab recorre los días con nivel en orden cronológico.

- [x] **12. Añadir la consulta de fecha y minutos en `app.js`** — RF-4
  Delegar `mouseover`, `focusin` y `click` en `#heat-map` para escribir `#map-detail` con `formatDisplayDate` y `": X min"` (o `0 min`), y limpiarlo al salir del mapa o perder el foco.
  Hecho cuando: pasar el cursor, enfocar con Tab y tocar un día con nivel muestran `dd/mm/aaaa: X min`, y ningún día futuro muestra detalle ni recibe foco.

- [x] **13. Verificación final integral en Chrome DevTools MCP** — RF-1 a RF-6
  Probar en `file://`: formulario, racha y totales, mapa con días consecutivos, varias sesiones el mismo día, fechas futuras y datos inválidos, recarga, consola y vista móvil de 375 px.
  Hecho cuando: la consola no tiene errores, los valores y niveles coinciden con `spec.md`, la recarga conserva sesiones y mapa sin pérdida de datos, y no hay desplazamiento horizontal en móvil.

- [x] **14. Actualizar `MEMORY.md`** — RF-5 (gobernanza)
  Registrar estado final, archivos nuevos, decisiones relevantes y verificación realizada, manteniendo el límite de ~50 líneas.
  Hecho cuando: `MEMORY.md` refleja la funcionalidad terminada con encabezados seguidos de línea en blanco y un único salto de línea final.
