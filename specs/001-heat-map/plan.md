# Plan 001 — Mapa de calor de estudio

Spec: `specs/001-heat-map/spec.md` (Estado: aprobada, sin dudas abiertas).
Estado: aprobada (29/12/2026).

Este plan describe el CÓMO respetando la constitución (`docs/constitution.md`):
stack puro sin build, lógica separada del DOM, verificación con `node --test` +
Chrome DevTools, datos del usuario intactos y español en todo. No contiene
código real: solo pseudocódigo.

## 1. Archivos y responsabilidades

| Archivo | Acción | Responsabilidad | Cobertura |
|---|---|---|---|
| `logica.js` | **crear** | Funciones puras del mapa: utilidades de fecha, sumas por día, niveles, construcción de la cuadrícula y texto del tooltip. No toca DOM ni localStorage. | RF-1, RF-2, RF-3 (texto), RF-4, CL-1…CL-8 |
| `app.js` | modificar | Pintar el mapa (`pintarMapa` dentro de `pintarTodo`), crear las celdas en el DOM y gestionar el tooltip (ratón y táctil) con su recolocado en pantalla. Reutiliza las funciones de `logica.js`. | RF-2 (recalcular al guardar), RF-3, RNR-2 |
| `index.html` | modificar | Nueva sección "Mapa de estudio" entre la tarjeta de estadísticas y el formulario: contenedor de la cuadrícula + leyenda estática + contenedor del aviso. Añade `<script src="logica.js">` antes de `app.js`. | RF-1, RF-4 (leyenda) |
| `styles.css` | modificar | Cuadrícula con CSS Grid, los seis aspectos visuales (futuro, sin sesiones, 4 intensidades) como variables `:root`, leyenda y desplazamiento horizontal en móvil. | RF-1, RF-2, RNR-1, RNR-3 |
| `tests/mapa.test.js` | **crear** | Pruebas de la lógica pura con `node --test` (sin DOM, sin dependencias). | Verifica RF-1, RF-2, RF-4, RF-3 (texto) y CL-1…CL-8 |

**Aviso (regla de AGENTS.md: preguntar antes de crear archivos):** este plan
propone crear dos archivos nuevos, `logica.js` y `tests/mapa.test.js`. La
justificación está en la decisión D1 y en la sección 6; aprobar este plan
equivale a dar ese visto bueno.

**Por qué `logica.js` y no todo en `app.js`:** `app.js` accede a `document` y
`localStorage` apenas se carga (líneas 12-23 y 324-330), así que Node no puede
importarlo sin reescribir su arranque — y AGENTS.md manda no reescribir lo que
ya funciona. Un archivo clásico de funciones puras, cargado antes que `app.js`,
mantiene el `file://` (constitución 1), separa lógica de interfaz (constitución
3) y hace la lógica importable desde `node --test` (constitución 4). Las
utilidades de fecha `aTextoFecha` y `desdeTextoFecha` se mueven a `logica.js`
(sin cambiar su cuerpo) para que no haya dos implementaciones de la misma regla;
`app.js` seguirá usándolas porque los `function` de un script clásico son
globales. `lunesDeEstaSemana()` pasa a apoyarse en la nueva `lunesDe(fecha)`.

## 2. Funciones puras de lógica (en `logica.js`)

Regla de pureza: ninguna lee el DOM, ni `localStorage`, ni el reloj del
sistema. Cuando depende de la fecha del día, la recibe como parámetro (`hoy`
en texto "AAAA-MM-DD" o como `Date`). Todo devuelve resultados nuevos; nada
muta las sesiones de entrada (constitución 5: los derivados se calculan al
vuelo y no se guardan).

| Función | Entrada → Salida | Qué hace | Cobertura |
|---|---|---|---|
| `aTextoFecha(fecha)` | `Date` → `"AAAA-MM-DD"` | Se mueve desde `app.js` sin cambios (fecha local, nunca UTC). | RF-1 |
| `desdeTextoFecha(texto)` | `"AAAA-MM-DD"` → `Date` | Se mueve desde `app.js` sin cambios (construcción local a mano). | RF-1 |
| `fechaEsValida(texto)` | `string` → `boolean` | `true` solo si el texto tiene forma `AAAA-MM-DD` y es una fecha real (mes 1-12, día válido para ese mes: rechaza `"2026-13-99"` o `"2026-02-30"`). Se comprueba reconstruyendo el `Date` y comparando año/mes/día. | RF-4, CL-8 |
| `lunesDe(fecha)` | `Date` → `Date` | Lunes de la semana de `fecha` (misma regla lun-dom de AGENTS.md). | RF-1 |
| `sumarDias(fecha, dias)` | `Date`, `number` → `Date` | Copia la fecha y suma `dias` días de calendario en horario local; tolera días de 23/25 h. | RF-1, CL-7 |
| `minutosPorDia(sesiones)` | `array` → objeto `{ "AAAA-MM-DD": minutos }` | Suma los minutos de cada día. Ignora sesiones con fecha inválida o minutos no numéricos/negativos; los 0 suman sin efecto. No muta la entrada. | RF-2, RF-4, CL-4, CL-8 |
| `nivelDeIntensidad(minutos)` | `number` → `0…4` | 0→0; 1-30→1; 31-60→2; 61-120→3; >120→4 (umbrales fijos confirmados). | RF-2, CL-3 |
| `construirMapa(sesiones, hoy)` | `array`, `"AAAA-MM-DD"` → 12 semanas × 7 celdas `{ fecha, estado, minutos }` | La cuadrícula completa. `estado` es `"futuro"`, `"vacio"` o `"nivel1"`…`"nivel4"`; `minutos` es el total del día (0 en futuro y vacío). | RF-1, RF-2, CL-1, CL-2, CL-5, CL-6 |
| `textoTooltip(celda, anioActual)` | celda, `number` → `string` | `"mar 29 dic: 45 min"`, `"lun 22 dic: sin sesiones"`; añade el año solo si es distinto de `anioActual`; devuelve `""` en días futuros. Usa arrays propios de nombres (`lun…dom`, `ene…dic`) para no depender de los datos locales del navegador. | RF-3 |

## 3. Algoritmo en pseudocódigo

```text
minutosPorDia(sesiones):
  resultado = {}
  para cada sesion en sesiones:
    si NO fechaEsValida(sesion.fecha): continuar        # CL-8
    si minutos no es número finito o < 0: continuar     # CL-8
    resultado[sesion.fecha] = resultado[sesion.fecha] + sesion.minutos
  devolver resultado

nivelDeIntensidad(minutos):
  si minutos <= 0: 0          # CL-4
  si minutos <= 30: 1
  si minutos <= 60: 2
  si minutos <= 120: 3
  si no: 4                    # CL-3

construirMapa(sesiones, hoy):
  hoyFecha  = desdeTextoFecha(hoy)
  inicio    = sumarDias(lunesDe(hoyFecha), -77)   # lunes de hace 11 semanas
  minutos   = minutosPorDia(sesiones)             # RF-4: inválidas fuera
  mapa = []
  para semana en 0..11:                           # RF-1: 12 columnas
    columna = []
    para dia en 0..6:                             # 0 = lunes … 6 = domingo
      fechaTexto = aTextoFecha(sumarDias(inicio, semana*7 + dia))
      si fechaTexto > hoy:                       # RF-1: días futuros
        celda = { fecha: fechaTexto, estado: "futuro", minutos: 0 }
      si no:
        total = minutos[fechaTexto] o 0          # CL-1: sin sesión = 0
        nivel = nivelDeIntensidad(total)
        estado = nivel == 0 ? "vacio" : "nivel" + nivel
        celda = { fecha: fechaTexto, estado: estado, minutos: total }
    mapa.append(columna)
  devolver mapa                                  # RF-4: al vuelo, sin guardar

textoTooltip(celda, anioActual):
  si celda.estado == "futuro": ""               # RF-3: sin aviso
  partes = [abreviatura(celda.fecha)]            # "mar 29 dic" (+ " 2025"
                                                 # solo si el año != anioActual)
  si celda.estado == "vacio": devolver partes + ": sin sesiones"
  devolver partes + ": " + celda.minutos + " min"
```

La comparación de fechas como texto (`fechaTexto > hoy`) es segura porque
"AAAA-MM-DD" se ordena bien alfabéticamente; es el mismo truco que ya usa
`app.js` en `minutosDeEstaSemana` y `diasDeEsteMes`.

## 4. Interfaz: cómo se pinta

**`index.html`** — nueva sección `<section class="tarjeta">` con `<h2>Mapa de
estudio</h2>`, ubicada entre la tarjeta de estadísticas ("Esta semana") y el
formulario "Nueva sesión". Dentro:

- `div.mapa-scroll` (envoltorio con `overflow-x: auto` para móvil, RNR-1)
  que contiene `div#mapaCalor` (la cuadrícula; las celdas las crea `app.js`,
  igual que `pintarLista` crea los `li`).
- `p.mapa-leyenda` estática en el HTML con los cuatro niveles y sus rangos
  ("1–30 min", "31–60 min", "61–120 min", "más de 120 min"), cada uno con su
  muestra de color (RF-4).
- `div#mapaAviso` oculto por defecto: el tooltip reutilizable (RF-3).

Antes de `<script src="app.js">` se añade `<script src="logica.js">`.

**`app.js`** — `pintarMapa()`:

1. Llama `construirMapa(sesiones, hoyEnTexto())` (el reloj se consulta una
   sola vez, aquí; la lógica recibe `hoy` como parámetro).
2. Vacía `#mapaCalor` y crea: una columna de etiquetas de fila (L, M, X, J,
   V, S, D) y 12 columnas de 7 celdas. Cada celda es un `span` con clase
   `celda celda--<estado>` y `aria-label` con el texto del tooltip.
3. Registra los eventos del tooltip **por delegación** en `#mapaCalor`
   (un solo listener para las 84 celdas):
   - Ratón: `mouseover`/`mouseout` muestran y ocultan el aviso.
   - Táctil: `touchstart` sobre una celda muestra/mueve el aviso; un listener
     de `touchstart` en `document` que no alcance al mapa lo oculta (RF-3).
   - Celdas `"futuro"`: los handlers no hacen nada (RF-3).
4. `mostrarAviso(celda)`: escribe `textoTooltip(celda, new Date().getFullYear())`,
   posiciona el aviso con `position: fixed` junto a la celda (centrado debajo;
   si no hay sitio abajo, encima) y lo reajusta con `Math.max`/`Math.min` para
   que nunca se salga de la pantalla (RF-3).

`pintarTodo()` añade `pintarMapa()`: al guardar una sesión se recalcula todo
sin recargar (RNR-2, RF-2). No se guarda ningún dato derivado en
`localStorage` (RF-4, CF-3).

**`styles.css`**:

- Cuadrícula con CSS Grid: `grid-template-columns` de una columna estrecha
  para etiquetas + 12 columnas de celdas (~14 px con separación), 7 filas.
  Cada celda se coloca con `grid-column`/`grid-row` según semana y día.
- Seis aspectos como variables `:root` (continuando el tema "cuaderno"):
  `--mapa-futuro` (borde discontinuo, sin relleno), `--mapa-vacio` (borde
  fino, sin relleno), `--mapa-nivel1…4` (rellenos de intensidad creciente,
  distinguibles entre sí y del papel cálido). Los tonos exactos se fijan al
  implementar y se verifican con captura en la vista móvil (RNR-3).
- Ancho total ≈ 230 px: en móvil (375 px) cabe sin scroll; el envoltorio con
  `overflow-x: auto` es la red de seguridad si cambiara el tamaño de celda
  (RNR-1).
- Leyenda: muestra de color + texto en español, alineada bajo la cuadrícula.

## 5. Decisiones técnicas (con alternativa descartada)

- **D1. Lógica en `logica.js` nuevo** (sección 1). *Descartada:* proteger el
  arranque de `app.js` con guardas `typeof document` y exportar desde ahí —
  obliga a reescribir el arranque de una app que funciona (prohibido por
  AGENTS.md) y arriesga la v4. *Descartada también:* probar `app.js` extrayendo
  su fuente con expresiones regulares — frágil y oculta errores de carga.
- **D2. Tooltip propio (`#mapaAviso`) en vez del atributo `title`**. *Descartada:*
  `title` no se controla en táctil (no hay hover), no cumple el comportamiento
  de RF-3 (mover al tocar otra celda, ocultar al tocar fuera) ni la garantía de
  no salirse de la pantalla, y su aspecto no se puede alinear con el tema.
- **D3. `position: fixed` + `getBoundingClientRect()` para el aviso**, en vez
  de positioned dentro del envoltorio con scroll. *Descartada:* `absolute`
  dentro de `.mapa-scroll` exige compensar el scroll horizontal con cálculos
  extraños; `fixed` trabaja siempre contra el viewport, que es donde está la
  garantía de RF-3.
- **D4. Cuadrícula con CSS Grid y celdas colocadas por coordenadas**, en vez
  de 12 columnas `div` anidadas con flex. *Descartada:* los `div` de columna
  funcionan, pero el Grid deja el mapa de días explícito (fila = día de la
  semana, columna = semana), más fácil de leer para quien empieza.
- **D5. Eventos por delegación en el contenedor**, en vez de 84 listeners.
  *Descartada:* un listener por celda multiplica código y memoria sin beneficio.
- **D6. Nombres de días y meses en arrays propios** (`lun…dom`, `ene…dic`) en
  vez de `toLocaleDateString`. *Descartada:* los datos locales del navegador
  pueden variar (p. ej. "mar." con punto) y los tests en Node dependerían del
  ICU; los arrays dan el formato exacto de la spec ("mar 29 dic: 45 min") en
  cualquier entorno y son más didácticos.
- **D7. Leyenda estática en el HTML**, en vez de generada por JavaScript.
  *Descartada:* generarla duplicaría en código los umbrales que ya viven en la
  spec y en `nivelDeIntensidad`; estática siempre está en español y visible
  (RF-4).

## 6. Estrategia de tests con `node --test`

Archivo `tests/mapa.test.js` (lo encuentra el runner por el patrón
`*.test.js`). Usa solo lo que Node ya incluye: `node:test` y
`node:assert/strict` — la constitución (principio 4) prohíbe instalar librerías
de test. Importa las funciones con `require("../logica.js")`: al final de
`logica.js` hay un guard
`typeof module !== "undefined"` que el navegador ignora y Node aprovecha (el
proyecto no tiene `package.json`, así que `.js` se trata como CommonJS y no
hace falta npm ni build).

Casos de prueba, cada uno ligado a su requisito:

| # | Prueba | Cubre |
|---|---|---|
| 1 | `construirMapa` con hoy = miércoles "2026-12-30": 84 celdas; la primera es "2026-10-12" (lunes de hace 11 semanas) y la última cae en el domingo de la semana actual; solo hay celdas `"futuro"` después de hoy | RF-1 |
| 2 | Hoy es lunes "2027-01-04": la última columna tiene 1 día pasado y 6 `"futuro"` | CL-6 |
| 3 | Umbrales: 0→0, 1→1, 30→1, 31→2, 60→2, 61→3, 120→3, 121→4, 500→4 | RF-2, CL-3 |
| 4 | Dos sesiones el mismo día (20 + 15 min) suman 35 → `"nivel1"` | RF-2 |
| 5 | Sesiones corruptas se ignoran sin fallar: fecha "2026-13-99", fecha "2026-02-30", minutos -5, minutos "abc", minutos null; las válidas del mismo día siguen contando | RF-4, CL-8 |
| 6 | Día con 0 minutos → `"vacio"` | CL-4 |
| 7 | Sesión de hace 90 días (fuera del rango) no afecta a ninguna celda | CL-2 |
| 8 | Hoy = "2027-01-05": el rango incluye días de diciembre de 2026 y una sesión del 28/12 pinta su nivel | CL-5 |
| 9 | Cambio de hora: `sumarDias` sobre fechas locales sigue dando días de calendario consecutivos (p. ej. del 24/10/2026 al 29/10/2026, cruzando el fin del horario de verano) | CL-7 |
| 10 | `textoTooltip`: con sesiones → "mar 29 dic: 45 min"; año distinto → incluye el año; día vacío → "lun 22 dic: sin sesiones"; futuro → cadena vacía | RF-3 |
| 11 | Pureza: `construirMapa` y `minutosPorDia` no modifican el array de sesiones recibido (comparación profunda antes/después) | Constitución 3 y 5, CF-3 |
| 12 | `fechaEsValida` acepta "2026-12-29" y rechaza "2026-13-99", "2026-02-30", "abc", "" | RF-4, CL-8 |

Ejecución: `node --test` desde la raíz del proyecto. La lógica queda cubierta
sin DOM (CF-4); lo visual (colores distinguibles, tooltip en pantalla, móvil
375 px, consola limpia) se verifica después con el MCP de Chrome DevTools
(CF-2), como marca la constitución.

## 7. Trazabilidad: quién cubre qué

| Requisito | Parte del plan que lo cubre |
|---|---|
| RF-1 (12 semanas, futuros distintos) | `construirMapa` + CSS Grid + pruebas 1, 2 |
| RF-2 (sumas y niveles) | `minutosPorDia`, `nivelDeIntensidad`, variables `--mapa-nivel1…4`, pruebas 3, 4 |
| RF-3 (tooltip) | `textoTooltip`, handlers de `app.js`, `#mapaAviso`, prueba 10 |
| RF-4 (leyenda, al vuelo, datos inválidos) | Leyenda estática, `fechaEsValida`, `minutosPorDia`, pruebas 5, 12 |
| RNR-1 (móvil) | `.mapa-scroll` con `overflow-x: auto` + verificación DevTools |
| RNR-2 (actualiza al guardar) | `pintarMapa()` dentro de `pintarTodo()` |
| RNR-3 (colores distinguibles) | Variables `:root` + captura de vista móvil |
| RNR-4 (`file://`) | Scripts clásicos, sin módulos ni fetch |
| CL-1…CL-8 | Pruebas 1, 2, 5, 6, 7, 8, 9 + aspectos visuales |
| CF-1…CF-4 | Secciones 5 (D1-D7), 6 y verificación final con Chrome DevTools |

---

Siguiente fase del flujo sdd: **tareas** (`tasks.md`, máximo 20-30 min por
tarea, en orden de dependencia). No se empieza a implementar sin aprobación
explícita de este plan.