# Spec 001 — Mapa de calor de estudio

Estado: implementada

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

EL SISTEMA muestra 12 columnas: la semana actual y las 11 anteriores. El rango
empieza el lunes de la semana de hace 11 semanas y termina hoy; una sesión cuya
fecha sea anterior al primer día del rango queda fuera del mapa. Cada columna es
una semana de lunes a domingo y cada fila lleva la etiqueta del día de la semana
(L, M, X, J, V, S, D de lunes a domingo).

Criterios de aceptación (EARS):
- CUANDO el usuario abre la página, EL SISTEMA muestra las 12 últimas semanas
  terminando en la semana actual.
- CUANDO un día del rango aún no ha ocurrido (días futuros de la semana actual),
  EL SISTEMA lo dibuja con un aspecto propio (celda marcada, sin relleno),
  distinto del aspecto de un día pasado sin sesiones (celda vacía con borde).

### RF-2: Color según los minutos totales del día

Cada día se colorea según la suma de los minutos de todas sus sesiones del día,
con umbrales fijos confirmados por el usuario (no relativos al historial). El
mapa tiene seis aspectos visuales distinguibles entre sí: día futuro, día pasado
sin sesiones y cuatro niveles de intensidad.

| Aspecto | Minutos del día | Descripción |
|---------|-----------------|-------------|
| Futuro | aún no ha ocurrido | Celda marcada, sin relleno |
| Sin sesiones | 0 min | Celda vacía con borde |
| Nivel 1 | 1–30 min | Intensidad 1 (la más tenue) |
| Nivel 2 | 31–60 min | Intensidad 2 |
| Nivel 3 | 61–120 min | Intensidad 3 |
| Nivel 4 | más de 120 min | Intensidad 4 (la más fuerte) |

Criterios de aceptación (EARS):
- CUANDO un día tiene dos o más sesiones, EL SISTEMA suma todos sus minutos y
  pinta el nivel que corresponde a la suma (un día cuenta como un solo día).
- EL SISTEMA usa exactamente los cuatro niveles de la tabla: ningún día puede
  recibir un aspecto que no esté en la tabla.
- CUANDO cambian las sesiones guardadas (p. ej. al registrar una nueva),
  EL SISTEMA recalcula los colores del mapa en el mismo momento, sin recargar
  la página.

### RF-3: Tooltip informativo por día

- CUANDO el usuario pasa el ratón (o toca) una celda de día pasado con sesiones,
  EL SISTEMA muestra un aviso con el día de la semana, el día y el mes, y los
  minutos totales (p. ej. "mar 29 dic: 45 min"); SI el día pertenece a un año
  distinto del actual, ENTONCES EL SISTEMA incluye también el año.
- CUANDO el usuario pasa el ratón (o toca) una celda de día pasado sin sesiones,
  EL SISTEMA muestra un aviso indicándolo (p. ej. "lun 22 dic: sin sesiones").
- CUANDO el usuario pasa el ratón (o toca) una celda de día futuro, EL SISTEMA
  no muestra ningún aviso.
- CUANDO el usuario toca una celda en pantalla táctil, EL SISTEMA muestra el
  aviso junto a la celda; CUANDO toca otra celda, EL SISTEMA mueve el aviso a
  esa celda; CUANDO toca fuera del mapa, EL SISTEMA oculta el aviso.
- EL SISTEMA garantiza que el aviso no se sale de la pantalla en ninguna
  resolución.
- El aviso es solo informativo: tocar una celda no hace ninguna otra acción.

### RF-4: Leyenda y coherencia con los datos

- EL SISTEMA incluye una leyenda visible junto al mapa con los cuatro niveles de
  intensidad y sus rangos de minutos (p. ej. "1–30 min"), en español.
- EL SISTEMA calcula el mapa al vuelo a partir de las sesiones guardadas; no
  guarda ni calcula ningún dato derivado del mapa de forma permanente.
- SI existe una sesión con formato inválido en los datos guardados (fecha o
  minutos que no sean números válidos), ENTONCES EL SISTEMA ignora esa sesión al
  pintar el mapa, sin que el resto del mapa ni la app fallen.

## Requisitos no funcionales

- RNR-1: El mapa debe caber o desplazarse horizontalmente en móvil (375px de
  ancho) sin romper el resto de la página (comprobable midiendo desbordes).
- RNR-2: El mapa debe actualizarse al guardar una sesión, sin recargar la página.
- RNR-3: Cada nivel de intensidad debe distinguirse del fondo y de los niveles
  vecinos (comprobable con una captura de la vista móvil).
- RNR-4: El mapa debe seguir funcionando abriendo la app con doble clic
  (`file://`), sin servidor.

## Casos límite

- CL-1: Sin ninguna sesión guardada → las semanas pasadas se muestran con su
  aspecto "sin sesiones" y los días futuros con su aspecto propio; la leyenda
  explica los colores (decisión del usuario: sin mensaje de ayuda extra).
- CL-2: Sesión anterior al primer día del rango (hace 12 semanas o más) → no
  aparece en el mapa (sigue contando para la mejor racha).
- CL-3: Más de 120 min en total un mismo día → nivel 4, nunca más allá.
- CL-4: Día con 0 minutos registrados (imposible por el formulario actual, pero
  posible en datos antiguos) → se trata como día sin sesiones.
- CL-5: El rango cruza el cambio de año (p. ej. diciembre a enero) → las
  semanas se muestran completas aunque sus días pertenezcan a meses o años
  anteriores.
- CL-6: Hoy es lunes → la semana actual tiene un solo día transcurrido; los
  otros seis se muestran como futuros (aspecto de día futuro).
- CL-7: Cambio de hora (verano/invierno) dentro del rango → los días se
  calculan por fecha local, no por horas; un día de 23 o 25 horas sigue
  contando como un día.
- CL-8: Sesión con datos corruptos (fecha imposible, minutos negativos o no
  numéricos) → se ignora al pintar el mapa y el resto funciona con normalidad.

## Fuera de alcance (esta versión)

- FA-1: Navegar a semanas antiguas: el mapa siempre muestra las últimas 12
  semanas; no hay botones ni paginación hacia atrás.
- FA-2: Clic en un día filtra o resalta sus sesiones en la lista: el toque solo
  da tooltip.
- FA-3: Editar o borrar sesiones desde el mapa: es de solo lectura. (La app
  tampoco ofrece hoy editar o borrar sesiones; gestionarlo sigue siendo tema
  aparte, no de esta spec.)
- FA-4: Modo oscuro propio: los colores funcionan solo con el tema actual.
- FA-5: Más de 12 semanas o vista anual.
- FA-6: Corrección de la fecha del sistema del usuario si está mal puesta.

## Criterios de finalización

- CF-1: La spec y `AGENTS.md` describen el comportamiento del mapa y no se
  contradicen.
- CF-2: Todos los RF y CL se cumplen, verificados con pruebas de la lógica con
  `node --test` y de la app con el MCP de Chrome DevTools en escritorio y vista
  móvil 375px, sin errores de consola.
- CF-3: Los datos existentes en `diarioDeEstudio.sesiones` siguen siendo
  compatibles (sin migración ni formato nuevo) y ningún dato derivado del mapa
  se guarda.
- CF-4: Los cálculos del mapa (rango, sumas por día, niveles) son funciones que
  se pueden probar sin DOM, y sus textos (tooltip, leyenda) están en español y
  son entendibles por quien empieza a programar.

## Dudas abiertas

- Sin dudas abiertas. Las dos dudas iniciales se resolvieron el 29/12/2026:
  umbrales 30/60/120 confirmados por el usuario y, con historial corto, solo se
  muestran las celdas vacías (sin mensaje de ayuda).
