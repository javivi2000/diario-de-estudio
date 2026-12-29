/* =============================================
   Diario de Estudio
   - Registra sesiones de estudio
   - Muestra la racha de días consecutivos
   - Guarda todo en localStorage
   ============================================= */

// Clave con la que se guardan los datos en localStorage
const CLAVE_ALMACEN = "diarioDeEstudio.sesiones";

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

// Aquí vivirá la lista de sesiones al abrir la página.
// Cada sesión es un objeto con este formato:
// { id: 1234567890, fecha: "2026-12-29", tema: "Matemáticas", minutos: 45 }
let sesiones = [];

/* ---------- Utilidades de fecha (siempre en fecha local) ---------- */

// Convierte un objeto Date a texto "AAAA-MM-DD" usando la fecha
// LOCAL del usuario (getFullYear/getMonth/getDate), nunca UTC.
function aTextoFecha(fecha) {
  const ano = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

// Hace lo contrario: de "AAAA-MM-DD" a un Date en fecha local.
// (Si se hiciera con new Date("AAAA-MM-DD") se leería en UTC
// y podría desplazar el día, por eso se construye a mano.)
function desdeTextoFecha(texto) {
  const [ano, mes, dia] = texto.split("-").map(Number);
  return new Date(ano, mes - 1, dia);
}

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
function lunesDeEstaSemana() {
  const fecha = new Date();
  // getDay(): domingo = 0, lunes = 1... Con este cálculo retrocedemos
  // hasta el lunes (si hoy es lunes, no retrocedemos).
  const diasHaciaAtras = (fecha.getDay() + 6) % 7;
  fecha.setDate(fecha.getDate() - diasHaciaAtras);
  return aTextoFecha(fecha);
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

function pintarTodo() {
  pintarRacha();
  pintarSemana();
  pintarMes();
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

/* ---------- Arranque ---------- */

sesiones = cargarSesiones();

// La fecha del formulario empieza en hoy y no admite fechas futuras
campoFecha.value = hoyEnTexto();
campoFecha.max = hoyEnTexto();

pintarTodo();