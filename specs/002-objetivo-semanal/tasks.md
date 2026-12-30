# Tareas 002 — Objetivo semanal de estudio

Plan: `specs/002-objetivo-semanal/plan.md` (aprobada). Orden de
dependencia: cada tarea asume terminadas las anteriores. En las tareas lógicas,
tests primero (rojo) y después el código (`node --test` en verde); en las
visuales, verificación con el MCP de Chrome DevTools (escritorio y vista móvil
375 px, consola limpia).

- [x] **T1. Añadir `objetivoEsValido` a `logica.js` con sus tests.**
  Función pura que devuelve `true` solo para enteros entre 1 y 10080 inclusive;
  acepta strings y convierte, rechaza decimales, cero, negativos, fuera de rango
  y cualquier basura sin lanzar errores. Test primero: caso 1 de la sección 6
  del plan (acepta 1/60/10080 y "1"/"10080"; rechaza 0, -5, 10081, 30.5, "abc",
  "", null, undefined, {}). Añadir al `module.exports`.
  RF-1, CL-7, CL-10.
  - Hecho cuando: `node --test` pasa (rojo → verde) con el caso 1 y los tests
    anteriores de `tests/mapa.test.js` intactos.

- [x] **T2. Añadir `porcentajeDeProgreso`, `minutosRestantes` y
  `objetivoCumplido` a `logica.js` con sus tests.**
  Porcentaje redondeado a entero (puede pasar de 100; defensivo con objetivo
  inválido → 0); restantes con suelo 0; cumplimiento con `>=` (la igualdad
  cuenta). Tests primero: casos 2, 3 y 4 de la sección 6, incluido el caso de
  pureza 6 (ninguna función muta sus argumentos). Añadir al `module.exports`.
  RF-4, RF-5, CL-1, CL-3, CL-4, CL-5.
  - Hecho cuando: `node --test` verde con los casos 2, 3, 4 y 6.

- [x] **T3. Añadir `progresoTexto` a `logica.js` con su test.**
  Texto `"60 de 100 min · 60 %"` apoyado en `porcentajeDeProgreso`; con 0
  minutos → `"0 de X min · 0 %"`; al superarlo → `"130 de 100 min · 130 %"`.
  Test primero: caso 5 de la sección 6. Añadir al `module.exports`.
  RF-4, RNR-3, CL-1, CL-4.
  - Hecho cuando: `node --test` verde con el caso 5 y la suite completa.

- [x] **T4. Crear la zona de objetivo en la tarjeta "Esta semana" de
  `index.html`.**
  Dentro de la tarjeta, después de `#totalSemana`: `div#objetivoZona` con
  `p#objetivoProgreso` (oculto), `div.barra-progreso` > `div#barraRelleno`
  (oculta), `p#objetivoFelicitacion` (oculto), `p#objetivoAyuda` (visible por
  defecto), `form#formularioObjetivo` con `input#campoObjetivo` (number, min 1,
  max 10080, step 1, label "Objetivo semanal (min)") y botón "Guardar
  objetivo", y `p#objetivoError` (oculto). Sin botón de borrar (RF-2).
  Textos en español (RNR-3).
  RF-1, RF-2, RF-4, RF-5, RNR-3.
  - Hecho cuando: abriendo `index.html` con `file://` la tarjeta muestra la
    zona (ayuda visible, resto oculto) y el formulario de objetivo, sin errores
    de consola (verificado con Chrome DevTools).

- [x] **T5. Persistencia del objetivo en `app.js`.**
  `const CLAVE_OBJETIVO = "diarioDeEstudio.objetivo"` y `let objetivo = null`;
  `cargarObjetivo()` al arrancar (lee, valida con `objetivoEsValido`, corrupto
  → null; todo en `try/catch` → CL-9) y `guardarObjetivo(valor)` con
  `try/catch` silencioso. No se toca `diarioDeEstudio.sesiones`.
  RF-3, CL-7, CL-9.
  - Hecho cuando: con Chrome DevTools se fija un objetivo (a mano en la clave
    si aún no hay UI funcional), se recarga la página y sigue; con un valor
    corrupto ("abc", 0, 30.5) la app arranca como "sin objetivo" sin errores de
    consola.

- [x] **T6. `pintarObjetivo()` y formulario de edición en `app.js`.**
  `pintarObjetivo()` (pseudocódigo de la sección 3 del plan) dentro de
  `pintarTodo()`: texto de progreso, ancho de la barra topado a 100 % visual,
  felicitación solo mientras `total ≥ objetivo`, ayuda cuando no hay objetivo,
  input prellenado con el objetivo actual. Submit de `#formularioObjetivo`:
  valida con `objetivoEsValido`; inválido → error en español y mantiene el
  objetivo anterior; válido → adopta, `guardarObjetivo()` y `pintarTodo()`.
  RF-1, RF-2, RF-4, RF-5, RF-6, RNR-2.
  - Hecho cuando: con Chrome DevTools: fijar objetivo muestra progreso y
    barra; cambiarlo actualiza al instante sin recargar; valor inválido muestra
    el error y conserva el anterior; registrar una sesión que alcanza el
    objetivo muestra la felicitación al instante; sin objetivo se ve la ayuda.

- [x] **T7. Estilos de la zona de objetivo en `styles.css` y verificación
  móvil.**
  Variables `:root` nuevas (`--barra-fondo`, `--barra-relleno`, `--exito`,
  `--error`) continuando el tema "cuaderno"; pista y relleno de la barra con
  transición corta; aspecto de éxito para la felicitación y de error para el
  mensaje; zona de ancho completo sin anchos fijos para que quepa en 375 px.
  RNR-1, RNR-3, CL-10.
  - Hecho cuando: captura en la vista móvil (375 px) sin desbordes ni scroll
    horizontal nuevo; objetivo máximo (10080) y mínimo (1) se leen bien;
    colores coherentes con el tema; consola limpia.

- [x] **T8. Verificación final completa.**
  `node --test` verde (mapa + objetivo). Con Chrome DevTools: flujo completo
  (fijar objetivo → registrar sesiones → progreso/felicitación), recargar y
  cerrar/volver a abrir (persistencia, CF-4), sesión con fecha futura en datos
  antiguos no suma (CL-8), comprobación de que racha, mejor racha, total
  semanal, días del mes y mapa siguen igual (CF-3, RF-7), vista móvil 375 px y
  consola sin errores (CF-2, CF-5). Marcar la spec como implementada.
  RF-7, CF-1…CF-5, CL-2, CL-6, CL-8.
  - Hecho cuando: todos los criterios de finalización de la spec se cumplen y
    `node --test` + Chrome DevTools lo confirman.

- [x] **T9. Documentación: `AGENTS.md` y `MEMORY.md`.**
  En `AGENTS.md`, sección Datos: documentar la clave `diarioDeEstudio.objetivo`
  (valor entero 1–10080, opcional, no borrala nunca junto a las sesiones). En
  `MEMORY.md`: spec 002 implementada, la nueva clave, las decisiones D1-D7 y su
  porqué, y cómo se verifica (tests + DevTools). Mantener MEMORY.md en ~50
  líneas.
  CF-1, CF-4.
  - Hecho cuando: `AGENTS.md` y `MEMORY.md` describen el objetivo semanal sin
    contradecir la spec y sin datos sensibles.