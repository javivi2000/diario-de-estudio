/* =============================================
   Diario de Estudio
   - Registra sesiones de estudio
   - Muestra la racha de días consecutivos
   - Guarda todo en localStorage
   ============================================= */

// Clave con la que se guardan los datos en localStorage
const CLAVE_ALMACEN = "diarioDeEstudio.sesiones";

// Clave propia del objetivo semanal (spec 002, RF-3). Aquí NUNCA se
// toca diarioDeEstudio.sesiones: las sesiones son un dato sagrado.
const CLAVE_OBJETIVO = "diarioDeEstudio.objetivo";

// Referencias a los elementos del HTML
const formulario = document.getElementById("formularioSesion");
const campoFecha = document.getElementById("fecha");
const campoTema = document.getElementById("tema");
const campoMinutos = document.getElementById("minutos");
const numeroRacha = document.getElementById("numeroRacha");
const textoRacha = document.getElementById("textoRacha");
const numeroMejorRacha = document.getElementById("numeroMejorRacha");
const textoMejorRacha = document.getElementById("textoMejorRacha");
const totalSemana = document.getElementById("totalSemana");
const numeroDiasMes = document.getElementById("numeroDiasMes");
const textoDiasMes = document.getElementById("textoDiasMes");
const listaSesiones = document.getElementById("listaSesiones");
const mapaCalor = document.getElementById("mapaCalor");
const mapaAviso = document.getElementById("mapaAviso");

// Referencias de la zona de objetivo semanal (spec 002, T6)
const objetivoProgreso = document.getElementById("objetivoProgreso");
const barraProgreso = document.querySelector(".barra-progreso");
const barraRelleno = document.getElementById("barraRelleno");
const objetivoFelicitacion = document.getElementById("objetivoFelicitacion");
const objetivoAyuda = document.getElementById("objetivoAyuda");
const formularioObjetivo = document.getElementById("formularioObjetivo");
const campoObjetivo = document.getElementById("campoObjetivo");
const objetivoError = document.getElementById("objetivoError");

// Aquí vivirá la lista de sesiones al abrir la página.
// Cada sesión es un objeto con este formato:
// { id: 1234567890, fecha: "2026-12-29", tema: "Matemáticas", minutos: 45 }
let sesiones = [];

// Objetivo semanal en minutos (spec 002, RF-3). null = "sin objetivo"
// (estado inicial). Se rellena al arrancar con cargarObjetivo(); si
// localStorage falla, la app sigue funcionando solo con la memoria (CL-9).
let objetivo = null;

/* ---------- Utilidades de fecha (siempre en fecha local) ---------- */

// aTextoFecha y desdeTextoFecha ahora viven en logica.js
// (lógica pura compartida con el mapa de calor y sus tests).
// Se siguen usando aquí porque logica.js se carga antes y los
// function de un script clásico son globales.

// Devuelve la fecha de hoy como texto "AAAA-MM-DD" (fecha local).
function hoyEnTexto() {
  return aTextoFecha(new Date());
}

// Formatea una fecha para mostrarla en la lista, ej: "lun, 29 dic 2026"
function fechaBonita(textoFecha) {
  return desdeTextoFecha(textoFecha).toLocaleDateString("es-ES", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/* ---------- Guardar y cargar datos ---------- */

// Lee las sesiones guardadas. Si no hay nada o el dato está
// corrupto, devuelve una lista vacía para que la app no falle.
function cargarSesiones() {
  try {
    const guardado = localStorage.getItem(CLAVE_ALMACEN);
    return guardado ? JSON.parse(guardado) : [];
  } catch {
    return [];
  }
}

// Convierte la lista a texto y la guarda en localStorage.
function guardarSesiones() {
  localStorage.setItem(CLAVE_ALMACEN, JSON.stringify(sesiones));
}

// Lee el objetivo semanal guardado (spec 002, RF-3). La validación
// vive en logica.js (objetivoEsValido); aquí solo se lee y se delega.
// Si no hay nada guardado o el valor está corrupto ("abc", 0, 30.5,
// JSON roto...), devuelve null para comportarse como "sin objetivo"
// sin errores en consola (CL-7, decisión D6 del plan). Nunca lanza:
// si localStorage no está disponible, la app sigue en memoria (CL-9).
function cargarObjetivo() {
  try {
    const guardado = localStorage.getItem(CLAVE_OBJETIVO);
    if (guardado === null) {
      return null; // clave ausente → "sin objetivo"
    }
    const valor = Number(guardado);
    return objetivoEsValido(valor) ? valor : null;
  } catch {
    return null;
  }
}

// Guarda el objetivo semanal en su propia clave (spec 002, RF-3).
// Si localStorage falla (p. ej. navegación privada), no se hace nada:
// el valor sigue en memoria durante la sesión y no hay errores graves
// (CL-9, decisión D7 del plan). Nunca toca diarioDeEstudio.sesiones.
function guardarObjetivo(valor) {
  try {
    localStorage.setItem(CLAVE_OBJETIVO, String(valor));
  } catch {
    // Sin almacenamiento no hay nada que guardar; seguimos en memoria.
  }
}

/* ---------- Cálculo de la racha ---------- */

// Reglas:
// - Un día cuenta si tiene al menos una sesión.
// - La racha son días consecutivos con sesión que terminan hoy.
// - Si hoy aún no he estudiado pero ayer sí, la racha sigue viva.
function calcularRacha() {
  // Conjunto con las fechas únicas en las que hay sesiones
  const diasConSesion = new Set(sesiones.map((sesion) => sesion.fecha));

  const fechaActual = new Date();
  let fechaInicio = fechaActual;

  // Si hoy todavía no hay sesión, la racha depende de ayer
  if (!diasConSesion.has(aTextoFecha(fechaActual))) {
    fechaInicio.setDate(fechaInicio.getDate() - 1);
    if (!diasConSesion.has(aTextoFecha(fechaInicio))) {
      return 0; // Ni hoy ni ayer: la racha está rota
    }
  }

  // Desde la fecha de inicio, contamos días consecutivos hacia atrás
  let racha = 0;
  const fecha = new Date(fechaInicio);
  while (diasConSesion.has(aTextoFecha(fecha))) {
    racha++;
    fecha.setDate(fecha.getDate() - 1);
  }
  return racha;
}

// La mejor racha es la serie más larga de días consecutivos con
// al menos una sesión en todo el historial. No necesita terminar
// hoy (eso es propio de la racha actual).
// Se calcula al vuelo a partir de las sesiones: no se guarda nada
// en localStorage, así que no hay riesgo de perder datos.
function calcularMejorRacha() {
  // Fechas únicas (varias sesiones el mismo día = un solo día),
  // descartamos las fechas futuras porque no suman, y ordenamos.
  // El orden funciona porque "AAAA-MM-DD" se ordena bien como texto.
  const dias = [...new Set(sesiones.map((sesion) => sesion.fecha))]
    .filter((fecha) => fecha <= hoyEnTexto())
    .sort();

  let mejor = 0;
  let serie = 0;
  let anterior = null;

  for (const fecha of dias) {
    if (anterior === null) {
      serie = 1; // primer día: empieza una serie nueva
    } else {
      // ¿Esta fecha es exactamente el día siguiente de la anterior?
      // Math.round tolera los cambios de hora (verano/invierno).
      const saltoDias = Math.round(
        (desdeTextoFecha(fecha) - desdeTextoFecha(anterior)) / 86400000
      );
      serie = saltoDias === 1 ? serie + 1 : 1;
    }
    if (serie > mejor) {
      mejor = serie;
    }
    anterior = fecha;
  }
  return mejor;
}

/* ---------- Total de la semana ---------- */

// La semana va de lunes a domingo. Esta función devuelve el lunes
// de la semana actual como texto "AAAA-MM-DD" (fecha local).
// El cálculo del lunes vive en logica.js (función lunesDe),
// compartida con el mapa de calor.
function lunesDeEstaSemana() {
  return aTextoFecha(lunesDe(new Date()));
}

// Suma los minutos de las sesiones de la semana actual (desde el
// lunes hasta hoy). Las fechas futuras no cuentan. Se calcula al
// vuelo: no se guarda nada en localStorage.
function minutosDeEstaSemana() {
  const lunes = lunesDeEstaSemana();
  const hoy = hoyEnTexto();
  let total = 0;
  for (const sesion of sesiones) {
    // Comparar fechas como texto funciona porque "AAAA-MM-DD"
    // se ordena bien alfabéticamente.
    if (sesion.fecha >= lunes && sesion.fecha <= hoy) {
      total += sesion.minutos;
    }
  }
  return total;
}

// Convierte minutos a un texto legible: "45 min", "1 h", "1 h 5 min".
function minutosABonito(minutos) {
  if (minutos < 60) {
    return `${minutos} min`;
  }
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  const textoHoras = horas === 1 ? "1 h" : `${horas} h`;
  if (resto === 0) {
    return textoHoras;
  }
  return `${textoHoras} ${resto} min`;
}

/* ---------- Días estudiados este mes ---------- */

// Días estudiados este mes (desde el día 1 del mes actual hasta
// hoy). Varias sesiones el mismo día cuentan como un solo día y
// las fechas futuras no cuentan. Se calcula al vuelo: no se
// guarda nada en localStorage.
function diasDeEsteMes() {
  const hoy = hoyEnTexto();
  // Los 7 primeros caracteres de "AAAA-MM-DD" son el año y el mes,
  // p. ej. "2026-12". Comparando este prefijo sabemos si una fecha
  // pertenece al mes actual (lleva el año incluido, así que el
  // cruce de año también es seguro).
  const prefijoMes = hoy.slice(0, 7);
  const dias = new Set();
  for (const sesion of sesiones) {
    if (sesion.fecha.slice(0, 7) === prefijoMes && sesion.fecha <= hoy) {
      // El Set deduplica: varias sesiones el mismo día cuentan una vez.
      dias.add(sesion.fecha);
    }
  }
  return dias.size;
}

/* ---------- Pintar la pantalla ---------- */

function pintarRacha() {
  const racha = calcularRacha();
  numeroRacha.textContent = racha;
  textoRacha.textContent = racha === 1 ? "día seguido" : "días seguidos";

  const mejorRacha = calcularMejorRacha();
  numeroMejorRacha.textContent = mejorRacha;
  textoMejorRacha.textContent = mejorRacha === 1 ? "día" : "días";
}

function pintarLista() {
  listaSesiones.innerHTML = "";

  if (sesiones.length === 0) {
    const mensaje = document.createElement("p");
    mensaje.className = "lista-vacia";
    mensaje.textContent = "Aún no hay sesiones.";
    listaSesiones.appendChild(mensaje);
    return;
  }

  // De la más reciente a la más antigua:
  // primero por fecha; si dos sesiones son del mismo día,
  // la que se guardó después aparece antes.
  const ordenadas = [...sesiones].sort((a, b) => {
    if (a.fecha !== b.fecha) return a.fecha < b.fecha ? 1 : -1;
    return b.id - a.id;
  });

  for (const sesion of ordenadas) {
    const item = document.createElement("li");

    const info = document.createElement("div");
    info.className = "sesion-info";

    const tema = document.createElement("span");
    tema.className = "sesion-tema";
    tema.textContent = sesion.tema;

    const fecha = document.createElement("span");
    fecha.className = "sesion-fecha";
    fecha.textContent = fechaBonita(sesion.fecha);

    info.appendChild(tema);
    info.appendChild(fecha);

    const minutos = document.createElement("span");
    minutos.className = "sesion-minutos";
    minutos.textContent = `${sesion.minutos} min`;

    item.appendChild(info);
    item.appendChild(minutos);
    listaSesiones.appendChild(item);
  }
}

function pintarSemana() {
  totalSemana.textContent = minutosABonito(minutosDeEstaSemana());
}

function pintarMes() {
  const dias = diasDeEsteMes();
  numeroDiasMes.textContent = dias;
  textoDiasMes.textContent = dias === 1 ? "día" : "días";
}

// Mantiene el campo de objetivo asociado al mensaje de error
// (spec 002, RNR-7): si el error está visible, el campo se marca
// como inválido y lo describe con aria-describedby; si está
// oculto, se eliminan ambos atributos y el campo vuelve a su
// estado inicial. Se llama después de cada cambio de
// objetivoError.hidden, así los atributos reflejan siempre la
// visibilidad real del error (decisión D9 del plan).
function actualizarAsociacionError() {
  if (objetivoError.hidden) {
    campoObjetivo.removeAttribute("aria-invalid");
    campoObjetivo.removeAttribute("aria-describedby");
  } else {
    campoObjetivo.setAttribute("aria-invalid", "true");
    campoObjetivo.setAttribute("aria-describedby", "objetivoError");
  }
}

// Objetivo semanal: pinta el progreso, la barra y los mensajes
// (spec 002, T6). Los cálculos viven en logica.js; aquí solo se
// leen sus resultados y se escriben en el DOM. La zona nunca se
// oculta entera: si no hay objetivo se ve la ayuda (RF-4).
function pintarObjetivo() {
  const minutosHechos = minutosDeEstaSemana();

  if (objetivo === null) {
    // Sin objetivo: solo se muestra el mensaje de ayuda; el
    // progreso, la barra, la felicitación y el error quedan
    // ocultos y el campo de edición se deja vacío (RF-2).
    objetivoAyuda.hidden = false;
    objetivoProgreso.hidden = true;
    barraProgreso.hidden = true;
    objetivoFelicitacion.hidden = true;
    objetivoError.hidden = true;
    actualizarAsociacionError();
    campoObjetivo.value = "";
    return;
  }

  // Con objetivo: texto de progreso y barra proporcionales.
  objetivoAyuda.hidden = true;
  objetivoProgreso.hidden = false;
  barraProgreso.hidden = false;

  objetivoProgreso.textContent = progresoTexto(minutosHechos, objetivo);

  // La barra se topea en 100 % visual; el texto puede dar más
  // (CL-4, decisión D4 del plan).
  const porcentaje = porcentajeDeProgreso(minutosHechos, objetivo);
  barraRelleno.style.width = Math.min(porcentaje, 100) + "%";

  // La felicitación solo mientras se cumple el objetivo (RF-5):
  // en semanas nuevas el mensaje desaparece solo, sin código extra.
  objetivoFelicitacion.hidden = !objetivoCumplido(minutosHechos, objetivo);

  // El campo de edición se rellena con el objetivo actual: se
  // puede cambiar (RF-2) pero no hay forma de borrarlo.
  campoObjetivo.value = objetivo;

  // Aunque aquí no se toca el error, se sincroniza por si un
  // error anterior hubiera quedado visible al pintar (RNR-7).
  actualizarAsociacionError();
}

// Etiquetas de las filas del mapa, de lunes a domingo.
// "X" en vez de "M" para miercoles: así no se repite la letra.
const ETIQUETAS_DIA = ["L", "M", "X", "J", "V", "S", "D"];

// Dibuja el mapa de calor: 7 filas (días) por 12 columnas (semanas).
// La lógica (qué celda lleva qué color) vive en logica.js; aquí solo
// se crean los elementos del HTML, igual que pintarLista crea los li.
function pintarMapa() {
  // El reloj se consulta una sola vez aquí; la lógica recibe
  // "hoy" como parámetro y así se puede probar (constitución).
  const hoy = hoyEnTexto();
  const mapa = construirMapa(sesiones, hoy);
  const anioActual = new Date().getFullYear();

  mapaCalor.innerHTML = "";

  // Columna 1: etiquetas de día de la semana (L, M, X, J, V, S, D)
  for (let dia = 0; dia < ETIQUETAS_DIA.length; dia++) {
    const etiqueta = document.createElement("span");
    etiqueta.className = "mapa-etiqueta";
    etiqueta.textContent = ETIQUETAS_DIA[dia];
    etiqueta.style.gridColumn = "1";
    etiqueta.style.gridRow = String(dia + 1);
    mapaCalor.appendChild(etiqueta);
  }

  // Columnas 2 a 13: una por semana, con sus 7 celdas de arriba
  // (lunes) abajo (domingo).
  for (let semana = 0; semana < mapa.length; semana++) {
    for (let dia = 0; dia < mapa[semana].length; dia++) {
      const celda = mapa[semana][dia];

      const elemento = document.createElement("span");
      elemento.className = "celda celda--" + celda.estado;
      // Texto del aviso para lectores de pantalla; en días
      // futuros textoTooltip devuelve "" (sin aviso, RF-3).
      elemento.setAttribute("aria-label", textoTooltip(celda, anioActual));
      // Fecha, estado y minutos viajan en el elemento: el tooltip
      // (T6) los necesitará al señalar la celda.
      elemento.dataset.fecha = celda.fecha;
      elemento.dataset.estado = celda.estado;
      elemento.dataset.minutos = celda.minutos;
      elemento.style.gridColumn = String(semana + 2); // 1 = etiquetas
      elemento.style.gridRow = String(dia + 1);

      mapaCalor.appendChild(elemento);
    }
  }
}

/* ---------- Aviso (tooltip) del mapa, RF-3 ---------- */

// Muestra el aviso junto a una celda del mapa. Recibe el elemento
// de la celda: sus datos (fecha, estado y minutos) viajan en los
// atributos data-* que pintarMapa escribe en cada una.
function mostrarAviso(elemento) {
  // Los días futuros no muestran ningún aviso (RF-3).
  if (elemento.dataset.estado === "futuro") {
    return;
  }

  mapaAviso.textContent = textoTooltip(
    {
      fecha: elemento.dataset.fecha,
      estado: elemento.dataset.estado,
      minutos: Number(elemento.dataset.minutos),
    },
    new Date().getFullYear()
  );
  mapaAviso.hidden = false; // ya visible: ahora se puede medir

  // El aviso se coloca con position: fixed usando la posición de la
  // celda en la pantalla (getBoundingClientRect) y se reajusta para
  // que nunca se salga del viewport (RF-3, decisión D3 del plan).
  const rect = elemento.getBoundingClientRect();
  const aviso = mapaAviso.getBoundingClientRect();
  const aire = 8; // separación mínima respecto a los bordes

  // Centrado debajo de la celda; si no hay sitio abajo, encima.
  let top = rect.bottom + aire;
  if (top + aviso.height > window.innerHeight - aire) {
    top = rect.top - aviso.height - aire;
  }

  // Centrado en horizontal y ajuste final a los bordes: el aviso no
  // se sale de la pantalla sea cual sea la resolución (RF-3).
  let left = rect.left + rect.width / 2 - aviso.width / 2;
  left = Math.max(aire, Math.min(left, window.innerWidth - aviso.width - aire));
  top = Math.max(aire, Math.min(top, window.innerHeight - aviso.height - aire));

  mapaAviso.style.left = `${left}px`;
  mapaAviso.style.top = `${top}px`;
}

// Esconde el aviso: cuando el ratón sale del mapa o cuando se toca
// fuera de él (RF-3).
function ocultarAviso() {
  mapaAviso.hidden = true;
}

// Los eventos del aviso se registran por delegación en #mapaCalor:
// un solo listener para las 84 celdas (decisión D5 del plan). Como
// el listener vive en el contenedor, sigue funcionando cuando
// pintarMapa reconstruye las celdas al guardar una sesión.

// Ratón: al señalar una celda se muestra su aviso.
mapaCalor.addEventListener("mouseover", (evento) => {
  const celda = evento.target.closest(".celda");
  if (celda) {
    mostrarAviso(celda);
  }
});

// Ratón: al salir del mapa se oculta el aviso. Si el ratón pasa de
// una celda a otra del propio mapa, no se oculta: el mouseover de la
// nueva celda se encarga de moverlo.
mapaCalor.addEventListener("mouseout", (evento) => {
  const destino = evento.relatedTarget;
  if (destino && mapaCalor.contains(destino)) {
    return;
  }
  ocultarAviso();
});

// Dedo: tocar una celda muestra el aviso; tocar otra celda lo mueve
// (RF-3). Tocar una celda no hace ninguna otra acción.
mapaCalor.addEventListener("touchstart", (evento) => {
  const celda = evento.target.closest(".celda");
  if (celda) {
    mostrarAviso(celda);
  }
});

// Dedo: tocar fuera del mapa oculta el aviso (RF-3). Este listener
// vive en document para alcanzar cualquier otra parte de la página.
document.addEventListener("touchstart", (evento) => {
  if (!mapaCalor.contains(evento.target)) {
    ocultarAviso();
  }
});

function pintarTodo() {
  pintarRacha();
  pintarSemana();
  pintarObjetivo();
  pintarMes();
  pintarMapa();
  pintarLista();
}

/* ---------- Registrar una sesión ---------- */

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault(); // que el formulario no recargue la página

  const fecha = campoFecha.value; // ya viene como "AAAA-MM-DD"
  const tema = campoTema.value.trim();
  const minutos = parseInt(campoMinutos.value, 10);

  // Comprobación extra de seguridad (el navegador ya valida
  // campos vacíos y minutos <= 0 gracias a los atributos HTML)
  if (!fecha || tema === "" || Number.isNaN(minutos) || minutos <= 0) {
    return;
  }

  sesiones.push({
    id: Date.now(), // identificador único basado en la hora actual
    fecha: fecha,
    tema: tema,
    minutos: minutos,
  });

  guardarSesiones();
  pintarTodo();

  // Dejar el formulario vacío y la fecha otra vez en hoy
  formulario.reset();
  campoFecha.value = hoyEnTexto();
  campoTema.focus();
});

/* ---------- Fijar o cambiar el objetivo semanal ---------- */

// Submit de #formularioObjetivo (spec 002, RF-1 y RF-2). La
// validación vive en logica.js (objetivoEsValido); aquí solo se
// lee el campo, se delega y se guarda. Si el valor no es válido,
// se muestra un error en español y el objetivo anterior se queda
// intacto (RF-2: no hay forma de borrar el objetivo).
formularioObjetivo.addEventListener("submit", (evento) => {
  evento.preventDefault(); // que el formulario no recargue la página

  const valor = parseInt(campoObjetivo.value, 10);

  if (!objetivoEsValido(valor)) {
    objetivoError.textContent =
      "El objetivo debe ser un número entero entre 1 y 10080 minutos.";
    objetivoError.hidden = false;
    actualizarAsociacionError();
    return; // el objetivo anterior no se toca (RF-2)
  }

  objetivo = valor;
  guardarObjetivo(objetivo); // RF-3; si localStorage falla, sigue en memoria
  objetivoError.hidden = true;
  actualizarAsociacionError();
  pintarTodo(); // progreso y mensajes al instante (RNR-2)
});

/* ---------- Arranque ---------- */

sesiones = cargarSesiones();
objetivo = cargarObjetivo(); // objetivo semanal (null = "sin objetivo")

// La fecha del formulario empieza en hoy y no admite fechas futuras
campoFecha.value = hoyEnTexto();
campoFecha.max = hoyEnTexto();

pintarTodo();