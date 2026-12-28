# AGENTS.md — Diario de Estudio

Web estática para registrar sesiones de estudio y motivarse viendo la racha de días seguidos. Proyecto didáctico: el código debe poder entenderlo alguien que empieza a programar.

## Stack y estructura

- HTML, CSS y JavaScript puros: sin frameworks, librerías, npm, bundler ni build.
- Solo tres archivos: `index.html` (estructura), `styles.css` (estilos), `app.js` (lógica y datos).
- Debe funcionar abriendo `index.html` con doble clic (`file://`): nada de módulos ES (`type="module"`), `fetch` a archivos locales ni nada que requiera servidor.

## Convenciones

- Textos de la interfaz en español.
- Código simple, nombres descriptivos y sin comentarios en el código.
- Diseño limpio y responsive; cualquier pantalla nueva debe verse bien en el móvil.

## Datos

- `localStorage`, clave `diarioDeEstudio.sesiones`: array de objetos `{ fecha: "AAAA-MM-DD", tema, minutos }`.
- Cargar con `try/catch` y validar que sea array. Si cambias la forma de los datos, mantén compatibilidad con lo ya guardado o el usuario perderá sus sesiones.

## Límites

- ✅ Siempre: actualizar `MEMORY.md` al terminar cada tarea.
- ⚠️ Pregunta antes: crear archivos nuevos, cambiar el formato de los datos guardados.
- 🚫 Nunca: añadir dependencias, frameworks o un paso de build.

## Fechas, racha y totales (fácil equivocarse)

- Trabaja siempre con la fecha local del usuario. Construir con `new Date(año, mes-1, día)` y formatear con `getFullYear/getMonth/getDate`. Nunca uses `toISOString()` ni `new Date("AAAA-MM-DD")` (interpretan UTC y desplazan el día).
- Racha actual = días consecutivos con al menos 1 sesión que terminan hoy. Si hoy no hay sesión pero ayer sí, la racha sigue viva y se cuenta desde ayer.
- Mejor racha = máximo histórico de días consecutivos con sesión (fechas únicas, locales, ignorando fechas futuras). Se calcula al renderizar, no se guarda en `localStorage`.
- Varias sesiones el mismo día cuentan como un solo día para la racha. Las fechas futuras no suman.
- Semana = lunes a domingo en fecha local (`getDay()` devuelve 0 para domingo). Total semanal = suma de los minutos de todas las sesiones de esa semana, sin excluir sesiones repetidas el mismo día e ignorando fechas futuras. Se calcula al renderizar.
- Días estudiados este mes = fechas únicas locales del mes natural en curso hasta hoy, ignorando fechas futuras. Varias sesiones el mismo día cuentan como un solo día; se calcula al renderizar.

## Forma de trabajar

- Haz solo lo que se pide: no añadas funcionalidades por tu cuenta.
- Cambios pequeños y enfocados; no reescribas lo que ya funciona.
- Al terminar, resume qué has cambiado y cualquier decisión que deba revisar.

## Verificación

- No hay tests automáticos. Después de cada cambio, verifica con el MCP de Chrome DevTools: abre `index.html`, prueba la funcionalidad, revisa la consola y comprueba la vista móvil.
- Para empezar de cero: DevTools → Application → Local Storage → borrar la clave `diarioDeEstudio.sesiones`.

## Memoria

- Al empezar, lee `MEMORY.md` para conocer el estado del proyecto y las decisiones tomadas.
- Al terminar una tarea, actualízalo: estado actual, decisiones importantes (con su porqué) y errores a evitar. Mantenlo breve (máximo ~50 líneas).
- Si algo se convierte en una regla permanente, propón moverlo a `AGENTS.md` en lugar de dejarlo en la memoria.
- No guardes nunca datos sensibles (claves, tokens, datos personales).

## Comandos

- Tests: `node --test`  

## Reglas

- Lee `docs/constitution.md` y la spec activa (`specs/NNN-*/`) antes de tocar código.
