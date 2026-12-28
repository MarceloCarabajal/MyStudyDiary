# Memoria

## Estado actual

- App estática: `index.html`, `styles.css`, `app.js`, `logica.js` y `tests/logica.test.js` (sin dependencias/build, abre por `file://`).
- Funciona: formulario (fecha editable por defecto hoy, tema obligatorio, minutos > 0), racha actual, mejor racha, total de minutos estudiados esta semana, días estudiados este mes, lista de sesiones (más reciente a más antigua), persistencia en `localStorage`.
- Rediseño visual: identidad de «cuaderno encuadernado» (hoja fría, lomo azul, subrayado ámbar en la racha), sin emoji 🔥 ni tarjetas repetidas; lista como registro fecha | tema | minutos.
- `docs/constitution.md` aprobada (6 principios: stack mínimo, spec manda, lógica pura separada con `today` como parámetro, tests `node --test`, datos sagrados, código en inglés e interfaz/docs en español).
- Mapa de calor implementado y auditado RF a RF (spec/plan/tasks en `specs/001-heat-map/`, 14 tareas `[x]`): 12 columnas (11 semanas completas + semana en curso), lunes–domingo en fecha local, 4 niveles fijos (0 / 1–29 / 30–59 / ≥60 min), detalle `dd/mm/aaaa: X min` con cursor/teclado/toque, leyenda y marca no cromática (`○ · • ●`), días futuros vacíos y no enfocables, ignora futuras e inválidas sin borrar ni avisar, solo lectura, sin dudas abiertas.
- Código todo en inglés (principio 6): identificadores de `logica.js`, `app.js`, `index.html` y `styles.css`; textos visibles y documentación en español; clave `diarioDeEstudio.sesiones` y campos `{ fecha, tema, minutos }` intactos.
- `logica.js`: cálculos puros con `today` expuestos en `globalThis.StudyDiaryLogic` y `module.exports`; `app.js` solo pinta y escucha eventos desde `render()`.
- `node --test`: 17/17 en verde. Verificado en Chrome DevTools (`file://`, 375 px `mobile,touch`): racha 3 / mejor 3 / semana 135 / mes 3; 12 semanas, 84 casillas, 4 marcas visibles con `forced-colors: active` en claro y oscuro y en escala de grises; detalle con hover, foco y Tab; actualización inmediata al registrar; futuras, `2026-02-30`, 0 min y decimales excluidos y conservados; «30» como texto cuenta 30; sin autoactualización al cambiar `Date`; recarga y consola limpias; `scrollWidth === 375`. Captura `%TEMP%\opencode\diario-mapa-movil-375.png`.

## Decisiones

- Datos en `localStorage` clave `diarioDeEstudio.sesiones`, objetos `{ fecha: "AAAA-MM-DD", tema, minutos }`. Carga con `try/catch` y valida array.
- Fechas locales: `logica.js` construye/formatea con `Date` local (`getFullYear/getMonth/getDate`) y `new Date(year, month - 1, day + offset)`. Nunca UTC/ISO.
- Mapa: `getHeatMapWindow(today)` parte de `startOfWeek(today)` menos 77 días (12 columnas); `sumMinutesByDate` y `buildHeatMap` solo cuentan sesiones válidas (fecha `AAAA-MM-DD` existente ≤ hoy y entero > 0, aceptando texto numérico entero por compatibilidad), sin mutar ni borrar datos.
- Racha actual: días consecutivos con sesión que terminan hoy; si hoy no hay sesión pero ayer sí, sigue viva.
- Mejor racha: máximo histórico de días consecutivos (fechas únicas, locales, ignorando fechas futuras). Se calcula al renderizar, no se guarda.
- Total semanal: semana lunes a domingo en fecha local; suma los minutos de todas las sesiones de la semana (incluidas repetidas el mismo día) e ignora futuras. Calculado al renderizar.
- Días estudiados este mes: `calculateMonthDays` cuenta fechas únicas del mes natural local hasta hoy, ignorando futuras. Calculado al renderizar.
- `level-0` lleva glifo `○` (además de borde fino) para que los cuatro niveles se distingan por marca no cromática también en alto contraste e impresión (`@media print` con `print-color-adjust: exact`).
- Lista se mantiene ordenada al insertar (`insertSorted`), sin `id` ni `sort`.

## Errores a evitar

- Los encabezados de `AGENTS.md` y `MEMORY.md` necesitan una línea en blanco debajo (markdownlint MD022).
- OpenCode 1.19.6: en `opencode.json`, cada servidor MCP va bajo `mcp.<nombre>` con `"type": "local"` y `command` en array. No usar `mcpServers` ni `command`/`args` separados.
- En `opencode.json`, no poner `"$schema": "https://opencode.ai/config.json"`: el editor desactiva la descarga de esquemas y marca error.
- `SKILL.md` de fechas y `.opencode/commands/feature.md` deben conservar saltos de línea: front matter YAML y luego `#` como primer encabezado (markdownlint MD041).
- `docs/constitution.md` debe conservar saltos de línea; `AGENTS.md` debe terminar con un único salto de línea.
- No usar `toISOString()` ni `new Date("AAAA-MM-DD")` (desplaza el día por UTC), ni `getDay()` directamente como días desde lunes (`(getDay() + 6) % 7`).
- No cambiar clave/formato de datos guardados sin compatibilidad; no añadir archivos/dependencias/servidor ni fuentes externas.
- Al comprobar «Hecho cuando» con `addDays(..., -77)`, aplicarlo al lunes de `startOfWeek(today)`, no a `today`.
- Bajo `file://`, `document.styleSheets[i].cssRules` lanza `SecurityError`; usar `get_css_styles` o leer el CSS directamente.
