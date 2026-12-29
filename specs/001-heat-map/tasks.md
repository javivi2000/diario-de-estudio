# Tareas 001 — Mapa de calor de estudio

Plan: `specs/001-heat-map/plan.md` (aprobada). Orden de dependencia: cada tarea
asume terminadas las anteriores. En las tareas lógicas, tests primero (rojo) y
después el código (`node --test` en verde); en las visuales, verificación con el
MCP de Chrome DevTools.

- [x] **T1. Crear `logica.js` con las utilidades de fecha y su guard CommonJS.** *(hecha el 29/12/2026; cubre RF-1, CL-7, CL-8, CF-3)*
  Mover `aTextoFecha` y `desdeTextoFecha` desde `app.js` (sin cambiar su cuerpo),
  añadir `fechaEsValida`, `lunesDe` y `sumarDias`, y el guard
  `typeof module !== "undefined"` al final. `app.js` sigue usándolas (scripts
  clásicos comparten globales) y `lunesDeEstaSemana` se apoya en `lunesDe`.
  Escribir los tests de estas funciones en `tests/mapa.test.js`: caso 12
  (`fechaEsValida` acepta/rechaza) y caso 9 (`sumarDias` cruza el cambio de
  hora sin saltarse días de calendario).
  RF-1, CL-7, CL-8, CF-3.
  - Hecho cuando: `node --test` pasa (rojo → verde), `app.js` no cambió su
    comportamiento (abrir `index.html` y registrar una sesión funciona igual) y
    no hay dos implementaciones de las fechas movidas.

- [x] **T2. Añadir `minutosPorDia` y `nivelDeIntensidad` a `logica.js`.** *(hecha el 29/12/2026; cubre RF-2, RF-4, CL-3, CL-4, CL-8)*
  Suma por día ignorando sesiones con fecha inválida o minutos no numéricos o
  negativos (sin mutar la entrada); umbrales 0 / 1–30 / 31–60 / 61–120 / >120.
  Tests primero: casos 3 (umbrales), 4 (dos sesiones suman), 5 (corruptas
  ignoradas), 6 (0 minutos).
  RF-2, RF-4, CL-3, CL-4, CL-8.
  - Hecho cuando: `node --test` verde con los cuatro casos nuevos y los tests
    anteriores intactos.

- [x] **T3. Añadir `construirMapa` a `logica.js`.** *(hecha el 29/12/2026; cubre RF-1, RF-2, CL-1, CL-2, CL-5, CL-6)*
  12 semanas × 7 celdas desde el lunes de hace 11 semanas hasta la semana actual;
  estados `"futuro"` / `"vacio"` / `"nivel1"`…`"nivel4"` con sus minutos. Tests
  primero: casos 1 (84 celdas y límites del rango), 2 (hoy es lunes), 7 (fuera
  de rango no afecta), 8 (cruce de año) y 11 (pureza: no muta las sesiones).
  RF-1, RF-2, CL-1, CL-2, CL-5, CL-6.
  - Hecho cuando: `node --test` verde con los cinco casos nuevos.

- [x] **T4. Añadir `textoTooltip` a `logica.js`.** *(hecha el 29/12/2026; cubre RF-3)*
  `"mar 29 dic: 45 min"`, `"lun 22 dic: sin sesiones"`, año solo si difiere del
  actual, cadena vacía en futuros; nombres de días/meses en arrays propios. Test
  primero: caso 10.
  RF-3.
  - Hecho cuando: `node --test` verde con el caso 10 y la suite completa.

- [x] **T5. Pintar la cuadrícula del mapa en la página.** *(hecha el 29/12/2026; cubre RF-1, RF-2, RNR-2, RNR-4)*
  Sección "Mapa de estudio" en `index.html` (entre estadísticas y formulario) +
  `<script src="logica.js">`; `pintarMapa()` en `app.js` dentro de `pintarTodo`
  (etiquetas L, M, X, J, V, S, D y 12 columnas de celdas con `aria-label`);
  CSS Grid en `styles.css` con los seis aspectos visuales como variables
  `:root`.
  RF-1, RF-2, RNR-2, RNR-4.
  - Hecho cuando: con `file://` el mapa muestra 84 celdas correctas para un
    historial de prueba, actualiza al guardar una sesión sin recargar, 0
    errores de consola y cabe en 375 px sin scroll (verificado con Chrome
    DevTools, vista móvil).

- [x] **T6. Implementar el tooltip (ratón y táctil).**
  `#mapaAviso` oculto; eventos por delegación en `#mapaCalor`; `mouseover` /
  `mouseout` con el ratón; en táctil, tocar una celda muestra o mueve el aviso y
  tocar fuera lo oculta; `position: fixed` con `getBoundingClientRect()` y
  reajuste para no salirse de la pantalla; celdas futuras sin aviso.
  RF-3.
  - Hecho cuando: probado en Chrome DevTools con emulación táctil
    (`375x812x2,mobile,touch`): tocar una celda muestra su texto, tocar otra lo
    mueve, tocar fuera lo oculta, y el aviso nunca se sale de la viewport.

- [x] **T7. Leyenda estática y validación final.** *(hecha el 29/12/2026; cubre RF-4, RNR-1, RNR-3, CF-1…CF-4)*
  Leyenda `p.mapa-leyenda` en el HTML con los cuatro rangos y sus muestras de
  color. Verificación completa: `node --test` verde, capturas en vista móvil
    (colores distinguibles entre los seis aspectos), consola sin errores y flujo
    completo (registrar → el mapa se actualiza). Marcar la spec como
    implementada y actualizar `MEMORY.md`.
  RF-4, RNR-1, RNR-3, CF-1…CF-4.
  - Hecho cuando: los criterios de finalización de la spec se cumplen todos y
    `node --test` + Chrome DevTools lo confirman.