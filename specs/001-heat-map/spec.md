# Spec 001 — Mapa de calor de estudio

Estado: borrador pendiente de aprobación.

## Contexto y objetivo

El Diario de Estudio ya muestra la racha actual, la mejor racha, el total
semanal y los días estudiados del mes. Esos números resumen bien el esfuerzo,
pero no permiten ver de un vistazo CUÁNDO se estudió y con qué intensidad a lo
largo de las últimas semanas.

Objetivo: añadir un mapa de calor estilo GitHub que represente las últimas 12
semanas como una cuadrícula de días. Cuantos más minutos se hayan estudiado en
un día, más intenso será el color de su celda. Sirve para motivar al usuario al
hacer visible su constancia y también sus días flojos.

## Usuarios

- Estudiante que usa el diario (usuario único; sus datos viven en su navegador).
  Quiere ver su hábito de estudio sin leer la lista sesión a sesión.

## Historias de usuario

- HU-1: Como estudiante, quiero ver mis últimas 12 semanas de estudio en una
  cuadrícula de días, para visualizar mi constancia de un vistazo.
- HU-2: Como estudiante, quiero que la intensidad del color de cada día refleje
  los minutos estudiados, para distinguir días ligeros de días intensos.
- HU-3: Como estudiante, quiero saber cuántos minutos estudié un día concreto
  (pasando el ratón o tocando la celda), sin buscar en la lista.

## Requisitos funcionales

### RF-1: Rango de 12 semanas

El mapa muestra 12 columnas: la semana actual y las 11 anteriores. Cada columna
es una semana de lunes a domingo, y cada fila representa un día de la semana
(con su etiqueta: L, X, V, J, S, D, L).

Criterios de aceptación (EARS):
- Cuando el usuario abre la página, el mapa debe mostrar las 12 últimas semanas
  terminando en la semana actual.
- Cuando un día del rango aún no ha ocurrido (días futuros de la semana actual),
  el mapa debe mostrarlo como celda vacía, visualmente distinta de un día
  pasado sin sesiones.

### RF-2: Color según los minutos totales del día

Cada día se colorea según la suma de los minutos de todas sus sesiones, con
umbrales fijos (no relativos al historial):

| Nivel | Minutos del día | Aspecto |
|-------|-----------------|---------|
| 0 | 0 min (o días futuros) | Celda vacía/sin relleno |
| 1 | 1–30 min | Color claro |
| 2 | 31–60 min | Color medio |
| 3 | 61–120 min | Color fuerte |
| 4 | más de 120 min | Color máximo |

- Cuando dos o más sesiones caen el mismo día, el mapa debe usar la suma de sus
  minutos para elegir el color (un día cuenta como un solo día).
- Si el usuario borra una sesión y un día pasa de tener 70 a 20 minutos, el mapa
  debe reflejar el nuevo nivel al recargar/pintar.

### RF-3: Tooltip informativo por día

- Cuando el usuario pasa el ratón (o toca) una celda con sesiones, el sistema
  debe mostrar un aviso breve con la fecha completa y los minutos totales de
  ese día (p. ej. "martes 29 dic: 45 min").
- Cuando el usuario pasa el ratón (o toca) una celda de día pasado sin sesiones,
  el sistema debe mostrar un aviso indicándolo (p. ej. "lunes 22 dic: sin
  sesiones").
- Cuando el usuario pasa el ratón (o toca) una celda de día futuro, el sistema
  no debe mostrar ningún aviso.
- El aviso debe ser solo informativo: tocar la celda no debe hacer ninguna otra
  acción.

### RF-4: Leyenda y coherencia con los datos

- El mapa debe incluir una leyenda breve que explique qué significa cada nivel
  de color.
- Los días representados deben coincidir con las sesiones guardadas en
  `diarioDeEstudio.sesiones`; el mapa nunca inventa ni altera datos.

## Requisitos no funcionales

- RNR-1: El mapa debe verse bien y ser usable en móvil (375px de ancho): si la
  cuadrícula no cabe, puede desplazarse horizontalmente sin romper el resto de
  la página.
- RNR-2: El mapa debe actualizarse al guardar o borrar sesiones, sin recargar
  la página.
- RNR-3: Los colores del mapa deben leerse bien sobre el fondo de papel cálido
  del tema actual.
- RNR-4: El mapa debe seguir funcionando abriendo la app con doble clic
  (`file://`), sin servidor.

## Casos límite

- CL-1: Sin ninguna sesión guardada → las 12 semanas se muestran todas vacías.
- CL-2: Sesión hace más de 12 semanas → no aparece en el mapa (sigue contando
  para la mejor racha).
- CL-3: Muchas sesiones el mismo día (>120 min en total) → nivel máximo de
  color, nunca más allá.
- CL-4: Día con 0 minutos registrados (no puede ocurrir por el formulario, pero
  si existiera en datos antiguos) → se trata como día sin sesiones.
- CL-5: Lunes 1 de enero y otras semanas parciales en el borde izquierdo → las
  11 semanas anteriores siempre se muestran completas, aunque algunos días sean
  de un mes anterior.
- CL-6: Hoy es lunes → la semana actual solo tiene un día transcurrido; los
  otros seis se muestran como futuros (vacíos).

## Fuera de alcance (esta versión)

- FA-1: Navegar a semanas antiguas: el mapa siempre muestra las últimas 12
  semanas; no hay botones ni paginación hacia atrás.
- FA-2: Clic en un día filtra o resalta sus sesiones en la lista: el toque solo
  da tooltip.
- FA-3: Editar o borrar sesiones desde el mapa: es de solo lectura; gestionar
  sesiones sigue siendo solo el formulario y la lista.
- FA-4: Modo oscuro propio: los colores funcionan solo con el tema actual.
- FA-5: Más de 12 semanas o vista anual.

## Criterios de finalización

- CF-1: La spec y `AGENTS.md` describen el comportamiento del mapa y no se
  contradicen.
- CF-2: Todos los RF y CL se cumplen, verificados con el MCP de Chrome DevTools
  en escritorio y vista móvil 375px, sin errores de consola.
- CF-3: Los datos existentes en `diarioDeEstudio.sesiones` siguen siendo
  compatibles (sin migración ni formato nuevo).
- CF-4: El código del mapa queda en español y es entendible por quien empieza
  a programar.

## Dudas abiertas

- [NECESITA ACLARACIÓN] ¿Los umbrales exactos (30/60/120) los confirma el
  usuario o se ajustan tras una primera versión de prueba?
- [NECESITA ACLARACIÓN] ¿Se muestra algún texto de ayuda cuando el historial es
  muy corto (p. ej. "Aún no hay suficiente historial") o las celdas vacías
  hablan por sí solas?
