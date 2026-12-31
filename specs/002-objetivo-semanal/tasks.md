# Tareas 002 — Objetivo semanal de estudio

Plan: `specs/002-objetivo-semanal/plan.md` (aprobada). Orden de
dependencia: cada tarea asume terminadas las anteriores. En las tareas lógicas,
tests primero (rojo) y después el código (`node --test` en verde); en las
visuales, verificación con el MCP de Chrome DevTools (escritorio y vista móvil
375 px, consola limpia).

Las tareas T1–T9 corresponden a la r1 (implementada y verificada). Las tareas
T10–T14 corresponden a la revisión r2 de accesibilidad (sección 8 del plan):
RNR-6, RNR-7 y RNR-8, con CL-11 y CF-6. r2 no toca `logica.js` ni `tests/`, así
que `node --test` 18/18 es la regresión en cada tarea.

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

---

## Revisión r2 — Accesibilidad (sección 8 del plan)

- [x] **T10. Atributos ARIA de las regiones vivas en `index.html`.**
  Añadir `aria-live="polite"` y `aria-atomic="true"` a `p#objetivoProgreso`
  (línea 35) y `p#objetivoFelicitacion` (línea 39), y `role="alert"` a
  `p#objetivoError` (línea 48), según la sección 8.2 del plan (decisión D8).
  Son atributos estáticos: ningún JavaScript los gestiona y los tres elementos
  conservan su `hidden`. No se re-crean nodos, no se añade ninguna región
  paralela y no se mueven textos.
  RNR-6.
  - Hecho cuando: el árbol de accesibilidad de Chrome DevTools expone los dos
    mensajes como regiones vivas `polite` con `aria-atomic` y el error como
    `alert` (se provocan los cambios: fijar objetivo, guardar sesión, valor
    inválido); `node --test` 18/18 en verde (regresión; r2 no toca lógica) y
    consola limpia.

- [x] **T11. Asociación del error al campo en `app.js` (helper
  `actualizarAsociacionError`).**
  Helper único (sección 8.3 del plan, decisión D9): si `objetivoError.hidden`,
  elimina `aria-invalid` y `aria-describedby` de `#campoObjetivo`; si el error
  está visible, los pone (`aria-invalid="true"` y
  `aria-describedby="objetivoError"`). Se llama en los cuatro puntos de
  conmutación: rama sin objetivo de `pintarObjetivo()` (tras
  `objetivoError.hidden = true`, antes del `return`), final de la rama con
  objetivo de `pintarObjetivo()`, submit inválido (tras
  `objetivoError.hidden = false`, antes del `return`) y submit válido (tras
  `objetivoError.hidden = true`, antes de `pintarTodo()`). Invariante: los
  atributos del campo reflejan siempre la visibilidad del error.
  RNR-7.
  - Hecho cuando: con el error visible, `#campoObjetivo` expone `invalid=true`
    y una descripción que apunta a `#objetivoError` (árbol de accesibilidad de
    Chrome DevTools); al ocultarse el error (valor válido guardado o pintado sin
    error) desaparecen ambos atributos; `node --test` 18/18 y consola limpia.

- [x] **T12. Contraste de la barra de progreso en `styles.css`.**
  Nuevos valores solo para `--barra-fondo` y `--barra-relleno` en `:root`
  (líneas 18–19), según la sección 8.4 del plan (decisión D10): los tres pares
  de colores (relleno vs pista, relleno vs tarjeta blanca `--pagina: #ffffff` y
  pista vs tarjeta blanca) deben medir ≥ 3:1 con una herramienta de contraste
  (la de Chrome DevTools). Orientación de la spec, no obligatoria: relleno
  `#451a03` (ámbar muy oscuro) y pista `#8a8272` (gris cálido medio); lo
  medible son los tres 3:1, no los colores concretos. No se toca `--mapa-*`
  (el mapa conserva `--mapa-nivel3: #f0b429`), `--borde`, `--exito` ni
  `--error`; se mantiene la estética "cuaderno" (papel cálido, tinta, ámbar).
  RNR-8, CL-11.
  - Hecho cuando: los tres pares miden ≥ 3:1 en Chrome DevTools con los
    colores finales; el mapa de calor conserva sus colores de celda;
    `node --test` 18/18.

- [x] **T13. Verificación final de r2 con Chrome DevTools.**
  Las cinco comprobaciones de la sección 8.5 del plan: (1) árbol de
  accesibilidad en los tres estados — progreso (fijar objetivo o registrar
  sesión), error (valor inválido) y felicitación (sesión que alcanza el
  objetivo) — con los atributos de RNR-6 y RNR-7 que aparecen y desaparecen en
  el momento correcto; (2) los tres pares de contraste de la barra ≥ 3:1;
  (3) el mapa de calor no cambia; (4) vista móvil 375 px sin desbordes ni
  scroll horizontal nuevo y ningún mensaje que dependa solo del color (CL-11);
  (5) consola limpia en todos los flujos. Flujo completo: fijar objetivo →
  valor inválido → registrar una sesión que alcanza el objetivo. Marcar la
  spec como implementada (r1 + r2).
  CF-6, CL-11.
  - Hecho cuando: CF-6 se cumple íntegro (atributos verificados, tres 3:1
    medidos, mapa intacto, consola limpia) y `node --test` sigue 18/18.

- [x] **T14. Documentación: `MEMORY.md`.**
  Actualizar `MEMORY.md` (máximo ~50 líneas, resumiendo lo que ya no aporte):
  spec 002 con la revisión r2 implementada y verificada; las decisiones D8–D10
  y su porqué (atributos ARIA estáticos, helper único de asociación, oscurecer
  solo las dos variables de la barra); cómo se verifica (árbol de accesibilidad
  en los tres estados, tres pares ≥ 3:1, mapa de calor intacto); y que el mapa
  de calor sigue fuera de cualquier cambio de colores. Sin datos sensibles.
  CF-6.
  - Hecho cuando: `MEMORY.md` describe la r2 sin contradecir la spec ni el plan
    y `node --test` 18/18.