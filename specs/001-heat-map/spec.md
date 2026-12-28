# Especificación 001 — Mapa de calor de estudio

## Contexto y objetivo

El Diario de Estudio ya permite registrar sesiones y consultar la racha y varios totales, pero no ofrece una visión de conjunto de la constancia a lo largo del tiempo. Se quiere añadir un mapa de calor de los días estudiados en las últimas doce semanas: cuantos más minutos se hayan estudiado en un día, mayor o igual es la intensidad de su color, hasta saturar en el nivel intenso desde 60 minutos. El objetivo es que la persona vea de un vistazo su constancia, reconozca sus días de más dedicación y detecte huecos sin recorrer la lista completa de sesiones. El mapa se muestra siempre, es solo de lectura y no modifica las sesiones registradas.

## Usuarios

- Persona que estudia por su cuenta y se motiva viendo su constancia día a día.
- Persona que estudia en varios bloques al mismo día y necesita que el mapa refleje el tiempo total acumulado, no solo el número de sesiones.
- Persona que consulta el Diario en pantallas pequeñas, con teclado o con lector de pantalla, y necesita leer el mapa sin perder claridad.

## Historias de usuario

- Como estudiante, quiero ver las últimas doce semanas en un mapa de calor para apreciar mi constancia de un vistazo.
- Como estudiante, quiero que los días con más minutos se vean con un nivel de intensidad mayor o igual, hasta el nivel intenso desde 60 minutos, para distinguir el estudio breve del prolongado.
- Como estudiante, quiero saber la fecha y los minutos totales de un día al pasar el cursor, enfocarlo con el teclado o tocarlo en la pantalla, para consultar el dato exacto sin buscarlo en la lista.
- Como estudiante, quiero que el mapa se actualice al registrar una sesión para ver al momento cómo cambia mi historial.
- Como estudiante, quiero distinguir los niveles del mapa aunque el color no sea fiable, para poder leerlo en cualquier contexto.

## Requisitos funcionales

### RF-1 Ventana temporal y alineación

- Cuando se abre la vista o se registra una sesión, el sistema debe presentar 12 columnas semanales: las 11 semanas completas anteriores y la semana en curso, alineadas de lunes a domingo según la fecha local del momento.
- Mientras la semana en curso no haya terminado, el sistema debe mostrar únicamente los días hasta hoy y dejar los días futuros como casillas vacías, sin nivel de intensidad, sin detalle consultable y sin contar como días sin estudio.
- El sistema debe respetar los cambios de mes, de año y los años bisiestos al disponer los días en las columnas.

### RF-2 Total de minutos por día

- Cuando un día de la ventana tenga una o más sesiones válidas, el sistema debe sumar los minutos de todas ellas y asignar un único nivel de intensidad a ese día.
- Cuando un día de la ventana no tenga ninguna sesión válida, el sistema debe mostrarlo en el nivel de sin estudio (0 minutos).
- Cuando un día tenga sesiones válidas e inválidas a la vez, el sistema debe sumar únicamente las válidas y conservar las inválidas sin cambios.

### RF-3 Escala de intensidad

- El sistema debe representar el total de minutos de cada día con uno de cuatro niveles fijos y estables: sin estudio (0 minutos), bajo (de 1 a 29 minutos), medio (de 30 a 59 minutos) e intenso (60 minutos o más, sin límite superior).
- El nivel de cada día debe depender únicamente del total de minutos de ese día; registrar una sesión no debe cambiar el nivel de los demás días de la misma ventana.
- Los niveles no deben reescalarse al añadir sesiones ni al cambiar el máximo de minutos del historial.

### RF-4 Consulta, leyenda y accesibilidad

- El sistema debe mostrar siempre una leyenda que explique los cuatro niveles y su rango de minutos.
- Cuando la persona pase el cursor sobre un día, lo enfoque con el teclado o lo toque en pantalla táctil, el sistema debe mostrar la fecha en formato local legible (dd/mm/aaaa) y el total de minutos del día («0 min» si no hay sesiones válidas). Los días futuros no ofrecen detalle.
- El sistema debe distinguir los cuatro niveles sin depender únicamente del color, mediante una marca estable no cromática visible en cada casilla, además de la leyenda y del detalle.
- Los días con nivel deben ser alcanzables por teclado en orden cronológico y comunicar su fecha y total de minutos; los días futuros no deben ser alcanzables.

### RF-5 Actualización y conservación de los datos

- El mapa debe mostrarse siempre, incluso sin sesiones, en un bloque propio de solo lectura situado junto a la racha y antes del formulario.
- Cuando se registre una sesión, el sistema debe actualizar el mapa con el nuevo total del día correspondiente sin modificar, borrar ni reordenar las sesiones existentes.
- El mapa debe calcularse a partir de las sesiones y del día local considerado como hoy, sin guardar información propia ni duplicar datos.
- Cuando se abra de nuevo la vista, el sistema debe mostrar el mismo mapa para las mismas sesiones y el mismo día local.
- Si la fecha local cambia mientras la vista sigue abierta, el mapa no debe actualizarse por sí solo; debe hacerlo al registrar una sesión o al volver a abrir la vista.

### RF-6 Fechas futuras y datos no válidos

- Se considera sesión válida para el mapa la que tenga una fecha existente en formato `AAAA-MM-DD` que no sea futura respecto a hoy en fecha local, y unos minutos que representen un entero mayor que 0. Si los minutos están guardados como texto que representa un entero positivo, se cuentan con ese valor sin alterar la sesión guardada.
- Si una sesión tiene una fecha futura, una fecha mal formada o inexistente, o unos minutos iguales a 0, negativos, decimales o no numéricos, el sistema debe excluirla del cálculo del mapa sin borrarla, sin modificarla y sin mostrar un aviso.
- Toda sesión excluida del mapa debe seguir disponible en la lista de sesiones tal como estaba guardada.
- Si no hay sesiones válidas dentro de la ventana, el sistema debe mostrar las 12 columnas completas con todos los días hasta hoy en el nivel de sin estudio y los días futuros vacíos.

## Requisitos no funcionales

- Todos los cálculos de fechas y totales deben basarse en la fecha local del dispositivo, sin desplazar el día por interpretaciones en otro huso horario.
- La consulta del mapa y su actualización tras registrar una sesión deben percibirse inmediatas.
- El mapa debe mantener la legibilidad y el estilo del Diario de Estudio, y adaptarse a pantallas estrechas sin exigir desplazamiento horizontal.
- El mapa no debe solicitar datos nuevos al usuario ni enviar información fuera del dispositivo.

## Casos límite

- Sin sesiones registradas: todos los días hasta hoy aparecen en el nivel de sin estudio; los días futuros de la semana en curso quedan vacíos.
- Varias sesiones en un mismo día: se suman los minutos de las válidas y se pinta un solo cuadro con el nivel resultante; las inválidas se conservan sin cambios.
- Mezcla de sesiones válidas e inválidas el mismo día: solo cuentan las válidas y el detalle muestra ese total.
- Límites de umbral: 0 minutos es sin estudio; 1 y 29 son bajo; 30 y 59 son medio; 60 y cualquier entero superior son intenso.
- Sesión de 0 minutos: no cuenta como estudio; si es la única del día, el día se muestra en el nivel de sin estudio y la sesión permanece en la lista.
- Sesión en fecha anterior a la ventana: no aparece en el mapa, pero permanece en los datos y en la lista de sesiones.
- Sesión con fecha futura, fecha imposible (p. ej. `2026-02-30`), minutos decimales, negativos, cero, `NaN`, `Infinity` o texto no numérico: se excluye del mapa y se conserva sin cambios.
- Sesión con minutos guardados como texto numérico entero positivo (p. ej. «30»): se cuenta con ese valor y se conserva sin cambios.
- Días futuros de la semana en curso: casillas vacías, sin nivel, sin detalle y no alcanzables por teclado; no cuentan como días sin estudio.
- 29 de febrero en año bisiesto y semanas que cruzan fin de mes o fin de año: la alineación lunes a domingo respeta el calendario local.
- Historial más corto que la ventana: no se distingue entre días anteriores al primer uso y días sin estudio; todos los días hasta hoy se muestran igual.
- Cambio de día o de zona horaria del dispositivo con la vista abierta: el mapa se recalcula con la nueva fecha local al registrar una sesión o al volver a abrir la vista.
- Impresión, alto contraste o lectura sin color: los cuatro niveles siguen diferenciables por la marca no cromática y la leyenda.

## Fuera de alcance

- Editar o borrar sesiones desde el mapa; el mapa es solo de lectura.
- Filtros por tema, cambio del periodo mostrado o navegación entre años.
- Exportar o compartir el mapa, y ajustes persistentes del mapa.
- Objetivos, metas semanales o recordatorios.
- Mostrar los temas de las sesiones dentro del mapa.

## Criterios de finalización

- Cada requisito funcional tiene criterios de aceptación verificables y se ha comprobado con datos vacíos, días consecutivos, varias sesiones en un día, fechas antiguas, futuras, imposibles y no válidas.
- Se han verificado los límites de los umbrales, la alineación lunes a domingo en fecha local, la exclusión sin pérdida de sesiones y la actualización inmediata tras registrar una sesión.
- Se han comprobado la leyenda, el detalle con cursor, teclado y toque, la distinción sin color y la legibilidad en pantalla estrecha.
- Las pruebas automatizadas de la lógica de fechas, totales y niveles pasan sin fallos antes de dar por terminada la funcionalidad.
- No queda ninguna decisión de producto pendiente ni ninguna especificación abierta.
- La especificación cumple los principios de la constitución del proyecto.

## Dudas abiertas

Ninguna pendiente.
