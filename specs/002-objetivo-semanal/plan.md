# Plan 002 — Objetivo semanal de estudio

Spec: `specs/002-objetivo-semanal/spec.md` (Estado: aprobada, sin dudas abiertas).
Estado: aprobada (30/12/2026).

Este plan describe el CÓMO respetando la constitución (`docs/constitution.md`):
stack puro sin build, lógica separada del DOM, verificación con `node --test` +
Chrome DevTools, datos del usuario intactos y español en todo. No contiene
código real: solo pseudocódigo.

## 1. Archivos y responsabilidades

| Archivo | Acción | Responsabilidad | Cobertura |
|---|---|---|---|
| `logica.js` | modificar | Añadir las funciones puras del objetivo: validación del valor, porcentaje, minutos restantes, cumplimiento y texto de progreso. No toca DOM ni localStorage. | RF-1, RF-2 (validación), RF-4, RF-5, CL-1, CL-3, CL-4, CL-5, CL-7, CL-10 |
| `app.js` | modificar | Persistencia del objetivo en `diarioDeEstudio.objetivo` (cargar/guardar con validación y `try/catch`), formulario de edición del objetivo y `pintarObjetivo()` dentro de `pintarTodo()`. | RF-1, RF-2, RF-3, RF-4, RF-5, RF-6, RNR-2, CL-6, CL-7, CL-8, CL-9 |
| `index.html` | modificar | Nueva zona de objetivo dentro de la tarjeta "Esta semana": texto de progreso, barra, mensaje de felicitación, mensaje de ayuda, formulario de edición y mensaje de error. | RF-1, RF-2, RF-4, RF-5, RNR-3 |
| `styles.css` | modificar | Barra de progreso (pista + relleno), aspecto del mensaje de felicitación y del error, y ajuste para móvil (375 px). Colores desde variables `:root`. | RNR-1, RNR-3, CL-10 |
| `tests/objetivo.test.js` | **crear** | Pruebas de la lógica pura del objetivo con `node --test` (sin DOM, sin dependencias). | Verifica RF-1, RF-4, RF-5 y CL-1, CL-3, CL-4, CL-5, CL-7, CL-10 |

**Aviso (regla de AGENTS.md: preguntar antes de crear archivos):** este plan
propone crear un solo archivo nuevo, `tests/objetivo.test.js`. La justificación
está en la decisión D1 y en la sección 6; aprobar este plan equivale a dar ese
visto bueno. La clave de almacenamiento `diarioDeEstudio.objetivo` ya fue
aprobada por el usuario en la spec (RF-3); no se toca `diarioDeEstudio.sesiones`.

**Por qué la lógica va en `logica.js` (ya existente):** es el archivo creado en
la spec 001 exactamente para esto: funciones puras, carga local antes de
`app.js` (compatible con `file://`), guard CommonJS para `node --test`. Añadir
ahí las funciones del objetivo reutiliza ese mecanismo sin crear un archivo
paralelo ni reescribir nada (constitución 1, 3 y 4).

## 2. Funciones puras de lógica (en `logica.js`)

Regla de pureza (la misma que manda la spec 001): ninguna lee el DOM, ni
`localStorage`, ni el reloj del sistema. Los minutos de la semana actual los
aporta quien llama (`app.js` pasa el resultado de `minutosDeEstaSemana()`);
las funciones del objetivo solo reciben números. Todo devuelve resultados
nuevos; nada muta lo que recibe (constitución 3 y 5: los derivados se calculan
al vuelo y no se guardan).

| Función | Entrada → Salida | Qué hace | Cobertura |
|---|---|---|---|
| `objetivoEsValido(valor)` | `number`/`string`/otro → `boolean` | `true` solo si el valor es un entero entre 1 y 10080, inclusive. Acepta strings (vienen de un input o de localStorage) y los convierte; rechaza decimales, cero, negativos, fuera de rango, texto no numérico y vacío. No lanza errores: cualquier basura devuelve `false` (CL-7). | RF-1, RF-2, RF-3, CL-7, CL-10 |
| `porcentajeDeProgreso(minutosHechos, objetivo)` | `number`, `number` → `number` | Porcentaje completado redondeado a entero: `Math.round((minutosHechos / objetivo) * 100)`. Puede pasar de 100 (CL-4). Defensivo: si el objetivo no es un entero ≥ 1, devuelve 0. | RF-4, CL-1, CL-4 |
| `minutosRestantes(minutosHechos, objetivo)` | `number`, `number` → `number` | Cuánto falta para cumplir: `objetivo - minutosHechos`, con suelo 0 (al superarlo, 0; nunca negativo). | RF-4 (HU-2), CL-4 |
| `objetivoCumplido(minutosHechos, objetivo)` | `number`, `number` → `boolean` | `true` si `minutosHechos >= objetivo` (igualar cuenta como cumplido, CL-3; superar también, CL-4). | RF-5, CL-1, CL-3, CL-4, CL-5 |
| `progresoTexto(minutosHechos, objetivo)` | `number`, `number` → `string` | `"60 de 100 min · 60 %"` usando `porcentajeDeProgreso`; con 0 minutos → `"0 de 100 min · 0 %"`; al superarlo → `"130 de 100 min · 130 %"` (CL-4). | RF-4, RNR-3, CL-1, CL-4 |

Se añaden al `module.exports` del guard CommonJS existente, junto a las del
mapa. Las funciones de fecha (`aTextoFecha`, `lunesDe`, etc.) no se tocan: el
progreso reutiliza el total semanal que ya existe (decisión D2).

## 3. Algoritmo en pseudocódigo

```text
objetivoEsValido(valor):
  numero = Number(valor)                  # "" → 0, "abc" → NaN, "60" → 60
  si Number.isInteger(numero) y 1 <= numero <= 10080:   # RF-1, CL-10
    true
  si no:                                  # CL-7: cualquier basura → false
    false

porcentajeDeProgreso(minutosHechos, objetivo):
  si objetivo no es entero >= 1: 0        # defensivo; la app nunca llama con
                                         # objetivo inválido (valida antes)
  Math.round((minutosHechos / objetivo) * 100)   # CL-4: puede dar > 100

minutosRestantes(minutosHechos, objetivo):
  max(0, objetivo - minutosHechos)       # CL-4: al superarlo, 0

objetivoCumplido(minutosHechos, objetivo):
  minutosHechos >= objetivo              # CL-3: la igualdad cuenta

progresoTexto(minutosHechos, objetivo):
  `"${minutosHechos} de ${objetivo} min · ${porcentajeDeProgreso(...)} %"`
```

En `app.js` (no puro: toca DOM y localStorage):

```text
cargarObjetivo():                        # arranque; RF-3, CL-7
  try:
    guardado = localStorage.getItem("diarioDeEstudio.objetivo")
    valor = guardado ? Number(guardado) : null
    si objetivoEsValido(valor): devolver valor   # si no, null → "sin objetivo"
  catch:                                 # CL-9: almacenamiento no disponible
    devolver null                        # la app sigue funcionando en memoria

guardarObjetivo(valor):
  try: localStorage.setItem("diarioDeEstudio.objetivo", String(valor))
  catch: no hacer nada                  # CL-9: sigue en memoria, sin errores graves

pintarObjetivo():                       # dentro de pintarTodo(); RF-4, RF-5
  minutosHechos = minutosDeEstaSemana()        # misma definición que ya existe (RF-7)
  si objetivo == null:                        # RF-4: zona visible, sin ocultar
    mostrar mensajeAyuda; ocultar progreso, barra, felicitacion
  si no:
    progresoTexto(minutosHechos, objetivo) → #objetivoProgreso
    anchoBarra = min(100, porcentajeDeProgreso(minutosHechos, objetivo))
    # la barra se topea en 100 % visual; el texto puede dar más (CL-4)
    si objetivoCumplido(minutosHechos, objetivo):
      mostrar felicitacion ("¡Objetivo cumplido!")   # RF-5; solo visual
    si no: ocultar felicitacion              # RF-5: nuevas semanas, mensaje fuera
  actualizar el input de edición con el objetivo actual (si lo hay)

formularioObjetivo submit:              # RF-1, RF-2
  valor = parseInt(campoObjetivo.value, 10)
  si NO objetivoEsValido(valor):
    mostrar mensajeError en español; NO tocar el objetivo anterior (RF-2)
    return
  objetivo = valor
  guardarObjetivo(objetivo)             # RF-3 (CL-9: si falla, sigue en memoria)
  ocultar mensajeError
  pintarTodo()                          # RNR-2: progreso y mensajes al instante
```

El lunes nuevo (CL-6) no necesita código extra: `minutosDeEstaSemana()` ya
cuenta solo desde el lunes de la semana actual, así que el progreso vuelve a 0
solo y el objetivo (variable + clave propia) se mantiene intacto (RF-6).

## 4. Interfaz: cómo se pinta

**`index.html`** — todo dentro de la tarjeta "Esta semana" (junto al total
semanal, como pide RF-4), después de `#totalSemana` y antes de `.mes-dias`:

- `div#objetivoZona` que agrupa la zona del objetivo:
  - `p#objetivoProgreso` — texto de progreso ("60 de 100 min · 60 %"),
    oculto por defecto (`hidden`); lo escribe `pintarObjetivo()`.
  - `div.barra-progreso` con `div#barraRelleno.barra-relleno` dentro — la
    barra visual; `app.js` fija el ancho del relleno en porcentaje (topado a
    100 % visual), oculta junto con el texto cuando no hay objetivo.
  - `p#objetivoFelicitacion` — "¡Objetivo cumplido!" oculto por defecto; se
    muestra solo mientras `total ≥ objetivo` (RF-5).
  - `p#objetivoAyuda` — mensaje breve de ayuda ("Fija tu objetivo semanal para
    ver cuánto llevas de él.") visible cuando no hay objetivo (RF-4); la zona
    nunca se oculta entera.
- Formulario de edición `form#formularioObjetivo` (tipo `number`, `min="1"`,
  `max="10080"`, `step="1"`, con label "Objetivo semanal (min)" y botón
  "Guardar objetivo"): permite fijar (RF-1) y cambiar (RF-2) el valor. No hay
  botón de borrar: el único estado "sin objetivo" es el inicial (RF-2).
- `p#objetivoError` oculto por defecto: mensaje de validación en español
  (RF-1, RF-2).

No cambia el orden de los `<script>`: `logica.js` ya se carga antes que
`app.js`.

**`app.js`**:

- `const CLAVE_OBJETIVO = "diarioDeEstudio.objetivo"` y `let objetivo = null`
  (se rellena al arrancar con `cargarObjetivo()`; RF-3).
- `pintarObjetivo()` (pseudocódigo de la sección 3) se añade a `pintarTodo()`:
  así el progreso y los mensajes se recalculan al registrar una sesión y al
  cambiar el objetivo, sin recargar (RNR-2, RF-2, RF-4, RF-5). No se guarda
  ningún derivado: progreso, porcentaje y cumplimiento se calculan al vuelo
  (RF-7, CF-3).
- El submit de `#formularioObjetivo` valida con `objetivoEsValido`, adopta o
  rechaza (RF-1, RF-2) y persiste con `guardarObjetivo()` (CL-9).
- `minutosDeEstaSemana()` no se toca: es la única definición de "minutos de
  esta semana" y la reutiliza el progreso (RF-7). Las fechas futuras ya quedan
  fuera de ella (CL-8).

**`styles.css`**:

- `.barra-progreso`: pista de ancho completo con fondo suave (borde fino,
  estilo "cuaderno"); `.barra-relleno`: relleno con color de acento y
  `transition` corta en el ancho. Colores como variables `:root` nuevas
  (`--barra-fondo`, `--barra-relleno`, `--exito`, `--error`), continuando el
  tema; los tonos exactos se fijan al implementar y se verifican en la vista
  móvil (RNR-3).
- `#objetivoFelicitacion` con aspecto de éxito (color `--exito`);
  `#objetivoError` con aspecto de error (color `--error`).
- La zona es de ancho completo dentro de la tarjeta: en móvil (375 px) el
  texto y la barra caben sin desbordes porque no hay anchos fijos; se comprueba
  con captura en la vista móvil y midiendo desbordes (RNR-1, CL-10: objetivo
  máximo "10080" y mínimo "1" se leen bien).

## 5. Decisiones técnicas (con alternativa descartada)

- **D1. Lógica en el `logica.js` existente** (sección 1). *Descartada:* crear
  `objetivo.js` aparte — duplicaría el mecanismo de guard CommonJS y carga
  clásica sin ventaja; `logica.js` existe justo para esto. *Descartada también:*
  meter la lógica en `app.js` — no sería probable con `node --test` sin
  reescribir su arranque (prohibido por AGENTS.md).
- **D2. Reutilizar `minutosDeEstaSemana()` de `app.js` sin moverlo**. Las
  funciones puras del objetivo reciben los minutos ya hechos como parámetro.
  *Descartada:* moverlo a `logica.js` como `minutosSemana(sesiones, hoy)` —
  obliga a reescribir código que ya funciona y ya está verificado (AGENTS.md:
  no reescribir lo que funciona); la spec (RF-7) solo exige una sola
  definición, y reutilizarla la cumple.
- **D3. Edición con un miniformulario en la propia tarjeta**, en vez de un
  modal o `prompt()`. *Descartada:* modal — más código y más riesgo de
  desbordes en 375 px para una sola entrada numérica; `prompt()` — aspecto no
  controlable y bloqueado en algunos contextos `file://`.
- **D4. Barra como `div` con ancho en % (topado visual a 100 %)**, en vez del
  elemento nativo `<progress>`. *Descartada:* `<progress>` no se estiliza bien
  entre navegadores para el tema "cuaderno" ni permite el tope visual sin
  trucos. El texto puede mostrar más de 100 % (CL-4); la barra se queda en 100
  % (decisión de plan: la spec no fija el comportamiento visual al superarlo).
- **D5. Actualización instantánea vía `pintarTodo()`**, en vez de recargar la
  página al cambiar el objetivo o al guardar una sesión. *Descartada:* recargar
  — rompe RNR-2 y la experiencia; `pintarTodo()` ya es el mecanismo probado de
  la app.
- **D6. Valor guardado corrupto → comportarse como "sin objetivo"** (CL-7), en
  vez de mostrar un error al arrancar. *Descartada:* error al arrancar —
  molesta en cada apertura y la spec pide exactamente el comportamiento
  silencioso; la validación con `objetivoEsValido` en `cargarObjetivo()` lo
  garantiza.
- **D7. `try/catch` en guardar/leer** (CL-9), en vez de dejar que la excepción
  suba. *Descartada:* dejar petar — un fallo de almacenamiento (p. ej.
  navegación privada) no debe romper el resto de la app; el objetivo sigue en
  memoria durante la sesión.

## 6. Estrategia de tests con `node --test`

Archivo `tests/objetivo.test.js` (lo encuentra el runner por el patrón
`*.test.js`). Solo lo que Node ya incluye: `node:test` y `node:assert/strict`
( constitución 4 prohíbe librerías de test). Importa con
`require("../logica.js")` aprovechando el guard CommonJS.

Casos de prueba, cada uno ligado a su requisito:

| # | Prueba | Cubre |
|---|---|---|
| 1 | `objetivoEsValido`: acepta 1, 60, 10080 y los strings "1", "10080"; rechaza 0, -5, 10081, 30.5, "abc", "", null, undefined, {} | RF-1, CL-7, CL-10 |
| 2 | `porcentajeDeProgreso`: 0/100 → 0; 60/100 → 60; 100/100 → 100; 130/100 → 130; redondeo 1/3 → 33 y 2/3 → 67; objetivo inválido (0, 2.5) → 0 sin lanzar | RF-4, CL-1, CL-4 |
| 3 | `objetivoCumplido`: 99/100 → false; 100/100 → true (igualdad); 130/100 → true; 0/100 → false; bajar el objetivo a 100 con 130 hechos → true | RF-5, CL-1, CL-3, CL-4, CL-5 |
| 4 | `minutosRestantes`: 60/100 → 40; 0/100 → 100; 130/100 → 0 (nunca negativo) | RF-4 (HU-2), CL-4 |
| 5 | `progresoTexto`: 60/100 → "60 de 100 min · 60 %"; 0/30 → "0 de 30 min · 0 %"; 130/100 → "130 de 100 min · 130 %" | RF-4, RNR-3, CL-1, CL-4 |
| 6 | Pureza: ninguna función muta sus argumentos (comparación antes/después) | Constitución 3 y 5, CF-3 |

Lo que no se puede probar sin DOM (persistencia,CL-9, mensajes en pantalla,
cambio de semana) se verifica con el MCP de Chrome DevTools: fijar objetivo →
recargar → sigue ahí; cerrar y volver a abrir → sigue; valor corrupto en la
clave → arranca como "sin objetivo" sin errores; registrar una sesión que
cumple el objetivo → aparece el mensaje al instante; semana nueva (lunes) →
progreso 0 y objetivo intacto (CL-2, CL-6); sesión con fecha futura en datos
antiguos → no suma (CL-8); vista móvil 375 px sin desbordes y consola limpia
(CF-2, CF-5).

## 7. Trazabilidad: quién cubre qué

| Requisito | Parte del plan que lo cubre |
|---|---|
| RF-1 (fijar objetivo, validación 1–10080) | `objetivoEsValido`, formulario de edición, `#objetivoError`, prueba 1 |
| RF-2 (editar al instante, sin borrar) | submit del formulario + `pintarTodo()`, ausencia de botón de borrar, prueba 1 |
| RF-3 (persistencia en clave propia) | `CLAVE_OBJETIVO`, `cargarObjetivo`/`guardarObjetivo`, verificación DevTools |
| RF-4 (progreso texto + barra + ayuda) | `progresoTexto`, `porcentajeDeProgreso`, `pintarObjetivo()`, zona de la tarjeta, pruebas 2 y 5 |
| RF-5 (celebrar al cumplir/superar) | `objetivoCumplido`, `#objetivoFelicitacion`, pruebas 3 y 5 |
| RF-6 (mismo objetivo todas las semanas) | objetivo en variable + clave propia; sin reset por cambio de semana (D2, CL-6) |
| RF-7 (compatibilidad, una sola definición de semana, sin derivados guardados) | reutilización de `minutosDeEstaSemana()` (D2), cálculo al vuelo en `pintarObjetivo()` |
| RNR-1 (cabe en 375 px) | zona de ancho completo sin anchos fijos + verificación DevTools |
| RNR-2 (actualiza sin recargar) | `pintarObjetivo()` dentro de `pintarTodo()` (D5) |
| RNR-3 (textos en español, legibles) | textos de la sección 4 + comentarios del código |
| RNR-4 (lógica probable sin DOM) | funciones puras en `logica.js` + `tests/objetivo.test.js` |
| RNR-5 (`file://`, sin dependencias) | scripts clásicos existentes, sin npm ni build |
| CL-1…CL-10 | pruebas 1–6 (CL-1, 3, 4, 5, 7, 10) + verificación DevTools (CL-2, 6, 8, 9) |
| CF-1…CF-5 | sección 5 (D1-D7), sección 6 y verificación final con Chrome DevTools |

---

Siguiente fase del flujo sdd: **tareas** (`tasks.md`, máximo 20-30 min por
tarea, en orden de dependencia). No se empieza a implementar sin aprobación
explícita de este plan.