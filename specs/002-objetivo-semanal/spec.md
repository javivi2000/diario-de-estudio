# Spec 002 — Objetivo semanal de estudio

Estado: implementada (r1 + r2)

Revisión r2 (30/12/2026, aprobada por el usuario): tras la auditoría QA de
accesibilidad se añaden RNR-6, RNR-7, RNR-8, CL-11 y CF-6; el resto de
requisitos no cambia. La r2 está implementada y verificada con Chrome DevTools
(tareas T10–T13). El usuario autorizó expresamente a oscurecer los colores de la
barra de progreso fijados en T7; esa paleta deja de ser inamovible en ese
punto. El mapa de calor de la spec 001 no se toca.

## Contexto y objetivo

El Diario de Estudio ya muestra el total semanal (lunes → hoy), la racha, la
mejor racha, los días del mes y el mapa de calor. Esos números resumen bien el
esfuerzo, pero no dan al usuario una meta contra la que compararse: saber cuántos
minutos se estudió es útil, pero no motiva tanto como saber cuánto se acerca o se
aleja de lo que uno quería estudiar.

Objetivo: añadir un objetivo semanal de estudio en minutos. El usuario fija
cuántos minutos quiere estudiar cada semana y la app le muestra cuánto lleva de
ese objetivo en la semana actual (mismo total semanal que ya se muestra: lunes →
hoy, sin fechas futuras). Al alcanzar o superar el objetivo, un mensaje visual lo
celebra. El objetivo es un valor fijo que se aplica a todas las semanas: no cambia
solo por pasar de semana.

Motivación: la meta visible convierte "esta semana he estudiado 90 min" en "voy al
60 % de mi objetivo", que es un impulso más directo para seguir estudiando.

## Usuarios

- Estudiante que usa el diario (usuario único; sus datos viven en su navegador).
  Quiere fijarse una meta semanal y ver de un vistazo cuánto lleva de ella.

## Historias de usuario

- HU-1: Como estudiante, quiero fijar cuántos minutos quiero estudiar cada
  semana, para tener una meta clara a la que acogerme.
- HU-2: Como estudiante, quiero ver cuántos minutos llevo de mi objetivo esta
  semana, para saber cuánto me falta para cumplirlo.
- HU-3: Como estudiante, quiero cambiar mi objetivo cuando quiera, para que
  siga siendo realista si cambio de ritmo.
- HU-4: Como estudiante, quiero que mi objetivo se recuerde entre visitas, para
  no tener que fijarlo cada vez que abro la app.
- HU-5: Como estudiante, quiero que la app me lo celebre cuando cumplo o supero
  mi objetivo, para motivarme a seguir.

## Definiciones

- **Objetivo semanal**: cantidad fija de minutos de estudio por semana que fija
  el usuario. Es un dato propio del usuario, no derivado de las sesiones; se
  aplica a todas las semanas y no cambia solo por pasar de semana.
- **Semana**: de lunes a domingo (calendario), la misma definición que ya usa el
  total semanal de la app.
- **Progreso**: minutos ya estudiados en la semana actual (desde el lunes hasta
  hoy; las fechas futuras no cuentan) comparados con el objetivo. Es el mismo
  número que ya se muestra como total de "Esta semana".
- **Cumplir el objetivo**: el total semanal es mayor o igual que el objetivo.
  **Superarlo**: el total semanal es mayor que el objetivo.

## Requisitos funcionales

### RF-1: Fijar el objetivo semanal

- EL SISTEMA permite fijar el objetivo semanal en minutos (un único valor que se
  aplica a todas las semanas).
- CUANDO el usuario fija un valor válido, EL SISTEMA lo adopta como objetivo y lo
  muestra.
- SI el valor no es un entero entre 1 y 10080, inclusive, ENTONCES EL SISTEMA
  no lo adopta y muestra un mensaje de error explicativo en español.

### RF-2: Editar el objetivo

- CUANDO el usuario cambia el objetivo, EL SISTEMA adopta el nuevo valor y
  actualiza el progreso y los mensajes al instante, sin recargar la página.
- SI el nuevo valor no es válido, ENTONCES EL SISTEMA mantiene el objetivo
  anterior y muestra un mensaje de error.
- EL SISTEMA no ofrece forma de borrar el objetivo: una vez fijado, solo puede
  cambiarse editando su valor. El único estado "sin objetivo" es el inicial,
  antes de fijar ninguno.

### RF-3: Persistencia del objetivo

- EL SISTEMA conserva el objetivo entre sesiones: sobrevive a recargar la página
  y a cerrar y volver a abrir el navegador.
- EL SISTEMA guarda el objetivo en una clave de almacenamiento nueva e
  independiente, `diarioDeEstudio.objetivo` (aprobada por el usuario), que no
  toca `diarioDeEstudio.sesiones`.
- SI no hay ningún objetivo guardado, o el valor guardado es inválido (no
  numérico, no entero o no positivo), ENTONCES EL SISTEMA se comporta como si no
  hubiera objetivo fijado, sin que la app falle.

### RF-4: Mostrar el progreso hacia el objetivo

- MIENTRAS hay un objetivo fijado, EL SISTEMA muestra el progreso de la semana
  actual: los minutos estudiados desde el lunes hasta hoy (las fechas futuras no
  cuentan) frente al objetivo.
- EL SISTEMA muestra el objetivo y el progreso dentro de la tarjeta "Esta
  semana", junto al total semanal.
- EL SISTEMA expresa el progreso como texto (minutos estudiados frente a los del
  objetivo, más el porcentaje completado redondeado a entero; p. ej. "60 de
  100 min · 60 %") y, además, con una barra visual que refleja ese porcentaje.
  Al superarlo, el porcentaje puede pasar de 100 %.
- CUANDO se registra una nueva sesión, EL SISTEMA actualiza el progreso sin
  recargar la página.
- CUANDO la semana cambia (empieza un lunes), EL SISTEMA reinicia el progreso a
  0 minutos y mantiene el objetivo.
- SI no hay objetivo fijado, ENTONCES EL SISTEMA muestra un mensaje de ayuda
  breve que invita a fijar el objetivo (no oculta la zona).

### RF-5: Celebrar al cumplir o superar el objetivo

- CUANDO el total semanal alcanza o supera el objetivo, EL SISTEMA muestra un
  mensaje de felicitación visible en español (p. ej. "¡Objetivo cumplido!").
- EL SISTEMA muestra ese mensaje solo mientras la condición (total ≥ objetivo) se
  cumple en la semana actual; SI al empezar una nueva semana el total vuelve a
  estar por debajo del objetivo, ENTONCES EL SISTEMA oculta el mensaje.
- La celebración es puramente visual: sin sonidos y sin notificaciones del
  sistema.
- CUANDO el usuario registra una sesión que alcanza o supera el objetivo, EL
  SISTEMA muestra el mensaje de inmediato, sin recargar la página.

### RF-6: El objetivo se aplica a todas las semanas

- EL SISTEMA aplica el mismo objetivo a todas las semanas: al pasar de semana no
  se resetea ni se propone cambiarlo; solo cambia lo que el usuario edite
  expresamente.

### RF-7: Compatibilidad con lo existente

- EL SISTEMA no modifica el formato de los datos de las sesiones guardadas ni
  ningún cálculo existente (racha actual, mejor racha, total semanal, días del
  mes y mapa de calor).
- EL SISTEMA calcula el progreso con el mismo total semanal que ya se muestra
  (lunes → hoy, sin fechas futuras): una sola definición de "minutos de esta
  semana" para toda la app.
- EL SISTEMA no guarda ningún dato derivado: el progreso, el porcentaje y el
  estado de cumplimiento se calculan al vuelo a partir de las sesiones y del
  objetivo.

## Requisitos no funcionales

- RNR-1: El objetivo, el progreso (texto y barra) y los mensajes deben caber sin
  romper el resto de la página en móvil (375 px de ancho), comprobable midiendo
  desbordes y con una captura de la vista móvil.
- RNR-2: La zona de objetivo y progreso debe actualizarse al registrar una
  sesión o al cambiar el objetivo, sin recargar la página.
- RNR-3: Todos los textos nuevos (objetivo, progreso, mensajes de error,
  felicitación y ayuda) están en español y son entendibles por quien empieza a
  programar.
- RNR-4: Los cálculos del objetivo (validación, porcentaje, estado de
  cumplimiento) son lógica que se puede probar sin DOM, siguiendo la constitución.
- RNR-5: Todo debe seguir funcionando abriendo la app con doble clic (`file://`),
  sin servidor y sin añadir dependencias.
- RNR-6: Los tres mensajes dinámicos de la zona de objetivo (`#objetivoProgreso`,
  `#objetivoFelicitacion` y `#objetivoError`) se anuncian a las tecnologías de
  asistencia cuando cambian, sin que el usuario tenga que buscarlos (WCAG 4.1.3
  "Status Messages", nivel AA):
  - `#objetivoProgreso` y `#objetivoFelicitacion` llevan `aria-live="polite"` y
    `aria-atomic="true"`: son mensajes de estado y se anuncian en la siguiente
    pausa, sin interrumpir lo que el usuario esté leyendo.
  - `#objetivoError` lleva `role="alert"` (equivale a `aria-live="assertive"` con
    `aria-atomic="true"`): al ser el error del formulario de objetivo, se
    anuncia en cuanto aparece.
  - Los tres elementos existen en el DOM desde el inicio, ocultos con `hidden`;
    al mostrarlos con su texto ya escrito, el cambio es observable como mutación
    de la región viva y se anuncia.
  - El anuncio lo hace el lector de pantalla, no la app: no suena nada ni se
    envía notificación del sistema (siguen valiendo RF-5 y FA-3).
  - Verificable inspeccionando los atributos en el árbol de accesibilidad de
    Chrome DevTools y provocando cada cambio (fijar objetivo, guardar sesión,
    valor inválido).
- RNR-7: Con el mensaje de error del objetivo (`#objetivoError`) visible, el
  campo `#campoObjetivo` queda asociado a él de forma programática (hoy ambos
  atributos son null con el error mostrado):
  - Al mostrar el error, el campo declara `aria-invalid="true"` y
    `aria-describedby="objetivoError"`: el lector de pantalla lee el mensaje
    como descripción del campo inválido.
  - Al ocultar el error (valor válido guardado o pintado sin error), se
    eliminan ambos atributos y el campo vuelve a su estado inicial.
  - `#objetivoError` existe en el DOM desde el inicio (oculto), así que la
    descripción apunta siempre a un elemento real.
  - Verificable en el árbol de accesibilidad: con el error visible, el campo
    expone `invalid=true` y una descripción que apunta a `#objetivoError`; con
    el error oculto, no aparece ninguno de los dos.
- RNR-8: La barra de progreso cumple el contraste no textual de WCAG 1.4.11
  (nivel AA, mínimo 3:1) en sus tres pares de colores: relleno vs pista,
  relleno vs tarjeta blanca y pista vs tarjeta blanca. Hoy los tres fallan
  (1.54:1, 1.86:1 y 1.21:1) y se arreglan oscureciendo `--barra-fondo` y
  `--barra-relleno`, cambio que el usuario autorizó expresamente:
  - Criterio medible: los tres ratios ≥ 3:1 con los colores finales, medidos
    con una herramienta de contraste (p. ej. la de Chrome DevTools).
  - Criterio cualitativo: se mantiene la estética "cuaderno" del tema (papel
    cálido, tinta, ámbar).
  - Orientación de colores (no obligatoria): un ámbar muy oscuro como relleno
    (p. ej. `#451a03`, ≈ 15:1 contra la tarjeta) y una pista gris cálida media
    (p. ej. `#8a8272`, ≈ 3.8:1 contra la tarjeta y ≈ 3.9:1 contra ese relleno).
    Nota: el ámbar `#b45309` del mapa (nivel 4) no sirve como relleno único:
    exigir 3:1 pista vs tarjeta limita la pista a una luminosidad ≤ 0.30 y con
    `#b45309` el par relleno vs pista pediría ≥ 0.577 a la vez: imposibles
    juntos. Lo medible son los tres 3:1, no los colores concretos.
  - El mapa de calor de la spec 001 (`--mapa-nivel3` comparte hoy `#f0b429` con
    la barra) queda fuera de alcance: no se toca.

## Casos límite

- CL-1: Objetivo fijado y cero sesiones esta semana → progreso 0 de X min (0 %),
  sin mensaje de felicitación.
- CL-2: Hoy es lunes → la semana tiene un solo día transcurrido; el progreso será
  bajo frente a un objetivo semanal completo. Es el comportamiento esperado: la
  semana acaba de empezar.
- CL-3: El total semanal es exactamente igual al objetivo → cuenta como
  cumplido y se muestra el mensaje de felicitación.
- CL-4: El total semanal supera el objetivo → se sigue mostrando el progreso
  (p. ej. 130 %) y el mensaje; superar el objetivo no tiene límite ni penalty.
- CL-5: El usuario baja el objetivo por debajo de lo ya estudiado esta semana →
  el progreso muestra de inmediato el objetivo como superado (≥ 100 %) con su
  mensaje.
- CL-6: Cambio de semana (domingo → lunes) → el progreso vuelve a 0 y el mensaje
  desaparece, pero el objetivo se mantiene intacto.
- CL-7: Objetivo guardado con un valor corrupto (texto, decimal negativo, cero,
  fuera de rango) → se ignora y se comporta como "sin objetivo"; la app no falla.
- CL-8: Sesión con fecha futura en los datos guardados (imposible con el
  formulario actual, posible en datos antiguos) → no suma al progreso, igual que
  en el total semanal existente.
- CL-9: No se puede guardar el objetivo (almacenamiento no disponible) → el
  objetivo sigue funcionando en memoria durante la sesión, sin errores graves ni
  pérdida del resto de datos.
- CL-10: Objetivo muy grande (p. ej. el máximo permitido) o muy pequeño (1 min) →
  se muestra correctamente en la tarjeta y en móvil.
- CL-11: Tras oscurecer los colores de la barra (RNR-8), la barra sigue visible
  y proporcionada en la vista móvil (375 px), y ningún mensaje depende solo del
  color: el progreso se transmite también como texto con porcentaje (RF-4), el
  error como texto asociado al campo (RNR-7) y la felicitación es texto en
  español.

## Fuera de alcance (esta versión)

- FA-1: Objetivos distintos por semana (p. ej. menos minutos en semana de
  exámenes): el objetivo es un único valor fijo para todas las semanas.
- FA-2: Objetivos diarios o mensuales.
- FA-3: Notificaciones del sistema, sonidos, correos o avisos fuera de la página.
- FA-4: Editar o borrar sesiones (sigue siendo tema aparte, como en la spec 001).
- FA-5: Historial del objetivo: cuántas semanas seguidas se cumplió, gráfico de
  cumplimiento o evolución del objetivo en el tiempo.
- FA-6: Sugerencias automáticas del objetivo a partir del historial de estudio.
- FA-7: Recompensas, logros o insignias más allá del mensaje de felicitación.

## Criterios de finalización

- CF-1: La spec y `AGENTS.md` describen el comportamiento del objetivo semanal y
  no se contradicen.
- CF-2: Todos los RF y CL se cumplen, verificados con pruebas de la lógica con
  `node --test` y de la app con el MCP de Chrome DevTools en escritorio y vista
  móvil 375 px, sin errores de consola.
- CF-3: Los datos existentes de `diarioDeEstudio.sesiones` siguen siendo
  compatibles (sin migración ni cambio de formato) y los cálculos existentes
  (racha, mejor racha, total semanal, días del mes, mapa) funcionan igual que
  antes.
- CF-4: El objetivo se guarda en la clave `diarioDeEstudio.objetivo` y sobrevive
  a recargar la página y a cerrar y volver a abrir el navegador; la clave queda
  documentada en `AGENTS.md` y `MEMORY.md`.
- CF-5: La zona de objetivo y progreso es visible y legible en móvil (375 px) sin
  desbordes, y todo funciona abriendo la app con doble clic (`file://`).
- CF-6: La revisión r2 queda verificada con Chrome DevTools: los atributos de
  RNR-6 y RNR-7 aparecen y desaparecen en los momentos descritos, los tres pares
  de la barra miden ≥ 3:1 (RNR-8), el mapa de calor no cambia y la consola
  sigue limpia.

## Dudas abiertas

- Sin dudas abiertas. Las seis dudas iniciales se resolvieron el 30/12/2026 con
  las decisiones del usuario: persistencia aprobada en la clave
  `diarioDeEstudio.objetivo`; mensaje de ayuda cuando no hay objetivo; rango de
  validación 1–10080 minutos; ubicación dentro de la tarjeta "Esta semana";
  progreso como texto con porcentaje más barra visual; y objetivo no borrable
  (solo editable).
