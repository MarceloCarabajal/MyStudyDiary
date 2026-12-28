# Memoria

## Estado actual

- App estática de 3 archivos: `index.html`, `styles.css`, `app.js` (sin dependencias/build, abre por `file://`).
- Funciona: formulario (fecha editable por defecto hoy, tema obligatorio, minutos > 0), racha actual, mejor racha, total de minutos estudiados esta semana, días estudiados este mes, lista de sesiones (más reciente a más antigua), persistencia en `localStorage`.
- Rediseño visual: identidad de «cuaderno encuadernado» (hoja fría, lomo azul, subrayado ámbar en la racha), sin emoji 🔥 ni tarjetas repetidas; lista como registro fecha | tema | minutos.
- Verificado en Chrome DevTools (`file://`): 3 sesiones consecutivas → racha 3, mejor racha 3, semana 135 min, mes 3 días; persiste tras recargar; consola sin mensajes; vista móvil 375 px sin desbordamiento horizontal. Captura en `%TEMP%\opencode\diario-movil-375.png`.
- `docs/constitution.md` aprobada (6 principios: stack mínimo, spec manda, lógica pura separada con `hoy` como parámetro, tests `node --test`, datos sagrados, código en inglés e interfaz/docs en español).
- Mapa de calor implementado (spec/plan/tasks en `specs/001-heat-map/`, las 14 tareas marcadas `[x]`): 12 columnas (11 semanas completas + semana en curso), lunes–domingo en fecha local, 4 niveles fijos (0 / 1–29 / 30–59 / ≥60 min), detalle `dd/mm/aaaa: X min` con cursor/teclado/toque, leyenda y marca no cromática (`· • ●`), días futuros vacíos y no enfocables, ignora futuras e inválidas sin borrar ni avisar (siguen en la lista), solo lectura, sin dudas abiertas.
- Archivos nuevos aprobados e implementados: `logica.js` (cálculos puros con `today`, expuestos en `globalThis.DiarioLogica` y `module.exports`) y `tests/logica.test.js` (17 pruebas con `node --test`, todas en verde); `app.js` delega en `DiarioLogica` los cálculos y pinta el mapa desde `renderizar()`.
- Verificación final en Chrome DevTools (`file://`, 375 px): 3 sesiones → racha 3, mejor 3, semana 135, mes 3, 12 semanas/84 casillas; detalle con hover, foco y Tab; actualización inmediata al registrar; futuras, `2026-02-30`, 0 min y decimales excluidos del mapa y conservados en lista; «30» como texto cuenta 30; recarga y consola limpias; sin desplazamiento horizontal; marcas visibles con `forced-colors: active`. Captura `%TEMP%\opencode\diario-mapa-movil-375.png`.

## Decisiones

- Datos en `localStorage` clave `diarioDeEstudio.sesiones`, objetos `{ fecha: "AAAA-MM-DD", tema, minutos }`. Carga con `try/catch` y valida array.
- Fechas locales: `logica.js` construye/formatea con `Date` local (`getFullYear/getMonth/getDate`) y `new Date(año, mes-1, día + desplazamiento)`. Nunca UTC/ISO.
- Mapa: `getHeatMapWindow(today)` parte de `startOfWeek(today)` menos 77 días (12 columnas); `sumMinutesByDate` y `buildHeatMap` solo cuentan sesiones válidas (fecha `AAAA-MM-DD` existente ≤ hoy y entero > 0, aceptando texto numérico entero por compatibilidad), sin mutar ni borrar datos.
- Racha actual: días consecutivos con sesión que terminan hoy; si hoy no hay sesión pero ayer sí, sigue viva.
- Mejor racha: máximo histórico de días consecutivos (fechas únicas, locales, ignorando fechas futuras). Se calcula al renderizar, no se guarda.
- Total semanal: semana lunes a domingo en fecha local; suma los minutos de todas las sesiones de la semana (incluidas repetidas el mismo día) e ignora fechas futuras. Se calcula al renderizar, no se guarda.
- Días estudiados este mes: `calcularDiasMes()` cuenta fechas únicas del mes natural local hasta hoy (`inicio = hoyTexto.slice(0, 7) + "-01"`), ignorando fechas futuras; se calcula al renderizar. Mes natural y días únicos, coherente con la racha.
- Lista se mantiene ordenada al insertar (`insertarOrdenada`), sin `id` ni `sort`.
- Diseño: una sola hoja `.cuaderno` con lomo azul; tipografías del sistema (Palatino/Georgia para títulos y racha, Trebuchet MS/Segoe UI para interfaz) para funcionar sin red; Paleta `#e6ecf2`, `#f8fafc`, `#16233a`, `#1f4be8`, `#c3d1e2`, `#f0c23c`.
- `renderizar()` crea tres spans por sesión (`.sesion-fecha`, `.sesion-tema`, `.sesion-detalle`) en vez de juntar minutos y fecha con `·`; solo cambia el marcado, no los datos ni el cálculo de fechas.
- Los IDs que usa `app.js` se conservan todos; formulario con fecha y minutos en dos columnas, tema a ancho completo.

## Errores a evitar

- Los encabezados de `AGENTS.md` y `MEMORY.md` necesitan una línea en blanco debajo (markdownlint MD022).
- OpenCode 1.19.6: en `opencode.json`, cada servidor MCP va bajo `mcp.<nombre>` con `"type": "local"` y `command` en array. No usar `mcpServers` ni `command`/`args` separados (formato Cursor/Claude): OpenCode no arranca.
- En `opencode.json`, no poner `"$schema": "https://opencode.ai/config.json"`: el editor tiene desactivada la descarga de esquemas (`json.schemaDownload.enable`) y marca error. `$schema` es opcional; OpenCode no lo necesita. OpenCode 1.19.6 lo reescribe al cargar la config: si reaparece, quitarlo otra vez.
- `SKILL.md` de fechas y `.opencode/commands/feature.md` deben conservar saltos de línea: front matter YAML y luego `#` como primer encabezado (markdownlint MD041).
- `docs/constitution.md` debe conservar saltos de línea: si queda en una sola línea, markdownlint trata todo como encabezado y marca MD026 por el punto final.
- `AGENTS.md` debe terminar con un único salto de línea (markdownlint MD047).
- No usar `toISOString()` ni `new Date("AAAA-MM-DD")` (desplaza el día por UTC).
- No usar `getDay()` directamente como días desde lunes (domingo devuelve 0); convertir con `(getDay() + 6) % 7`.
- No cambiar clave/formato de datos guardados sin compatibilidad.
- No añadir archivos/dependencias/servidor ni fuentes externas; debe seguir funcionando con doble clic.
- No confundir días únicos del mes con número de sesiones, ni mes natural con «últimos 30 días».
- No romper los IDs ni las clases `.sesion-*` al retocar el HTML/CSS.
- Al comprobar «Hecho cuando» con `addDays(..., -77)`, aplicarlo al lunes de `startOfWeek(today)`, no a `today` (si hoy es domingo da 6 días de diferencia).
