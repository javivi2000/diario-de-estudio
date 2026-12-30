/* =============================================
    Lógica pura del mapa de calor de estudio.
    - Funciones que NO tocan el DOM ni localStorage.
    - Todas las fechas son locales: nunca toISOString()
      ni new Date("AAAA-MM-DD") (eso se leería en UTC
      y desplazaría el día).
    - Cuando haga falta "hoy", se recibe como
      parámetro: nunca se consulta el reloj aquí.
    En el navegador se carga como script clásico antes
    que app.js; al final hay un guard para que Node
    pueda importarlas con node --test.
    ============================================= */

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

// ¿Es un texto "AAAA-MM-DD" que corresponde a una fecha real?
// Sirve para descartar datos corruptos sin que la app falle:
// rechaza formas raras ("abc", ""), números fuera de rango
// ("2026-13-99") y días que no existen ("2026-02-30").
// Se comprueba reconstruyendo el Date y viendo si los
// año/mes/día coinciden con los escritos.
function fechaEsValida(texto) {
  if (typeof texto !== "string") {
    return false;
  }
  const partes = texto.split("-");
  if (partes.length !== 3) {
    return false;
  }
  const ano = Number(partes[0]);
  const mes = Number(partes[1]);
  const dia = Number(partes[2]);
  if (!Number.isInteger(ano) || !Number.isInteger(mes) || !Number.isInteger(dia)) {
    return false;
  }
  const fecha = desdeTextoFecha(texto);
  return (
    fecha.getFullYear() === ano &&
    fecha.getMonth() === mes - 1 &&
    fecha.getDate() === dia
  );
}

// Devuelve el lunes de la semana de la fecha recibida
// (semanas de lunes a domingo, como manda AGENTS.md).
// Si la fecha ya es lunes, se devuelve ella misma.
function lunesDe(fecha) {
  const copia = new Date(fecha); // no se muta la fecha de entrada
  // getDay(): domingo = 0, lunes = 1... Con este cálculo
  // retrocedemos hasta el lunes.
  const diasHaciaAtras = (copia.getDay() + 6) % 7;
  copia.setDate(copia.getDate() - diasHaciaAtras);
  return copia;
}

// Suma (o resta, si es negativo) días de calendario a una fecha.
// Usa setDate, no milisegundos: un día puede durar 23 o 25 horas
// por los cambios de hora de verano/invierno.
function sumarDias(fecha, dias) {
  const copia = new Date(fecha); // no se muta la fecha de entrada
  copia.setDate(copia.getDate() + dias);
  return copia;
}

// Suma los minutos de estudio de cada día. Devuelve un objeto
// como { "AAAA-MM-DD": minutos }. Las sesiones con fecha
// inválida o minutos raros (no numéricos o negativos) se
// ignoran sin que la app falle; los minutos 0 suman sin
// efecto. No modifica el array de sesiones que recibe.
function minutosPorDia(sesiones) {
  const resultado = {};
  for (const sesion of sesiones) {
    if (!fechaEsValida(sesion.fecha)) {
      continue; // fecha imposible → sesión corrupta, fuera
    }
    if (!Number.isFinite(sesion.minutos) || sesion.minutos < 0) {
      continue; // minutos no numéricos o negativos → fuera
    }
    resultado[sesion.fecha] = (resultado[sesion.fecha] || 0) + sesion.minutos;
  }
  return resultado;
}

// Convierte los minutos de un día en un nivel de intensidad
// para colorear su celda del mapa (umbrales fijos de la spec):
// 0 → 0 (vacío); 1–30 → 1; 31–60 → 2; 61–120 → 3; más de 120 → 4.
function nivelDeIntensidad(minutos) {
  if (minutos <= 0) {
    return 0;
  }
  if (minutos <= 30) {
    return 1;
  }
  if (minutos <= 60) {
    return 2;
  }
  if (minutos <= 120) {
    return 3;
  }
  return 4;
}

// Construye la cuadrícula del mapa de calor: 12 columnas (semanas)
// de 7 días, desde el lunes de hace 11 semanas hasta el domingo de
// la semana actual. Devuelve un array de columnas; cada columna es
// un array de 7 celdas { fecha, estado, minutos }, de lunes a
// domingo. Los estados posibles son "futuro" (fecha posterior a
// hoy), "vacio" (sin sesiones) y "nivel1"…"nivel4".
// "hoy" llega como parámetro ("AAAA-MM-DD") para que la función no
// dependa del reloj y se pueda probar (constitución, principio 5).
function construirMapa(sesiones, hoy) {
  const hoyFecha = desdeTextoFecha(hoy);
  // 12 semanas = la semana actual + 11 anteriores: el punto de
  // partida es el lunes de hace 77 días (11 × 7).
  const inicio = sumarDias(lunesDe(hoyFecha), -77);
  const minutos = minutosPorDia(sesiones); // descarta corruptas (CL-8)

  const mapa = [];
  for (let semana = 0; semana < 12; semana++) {
    const columna = [];
    for (let dia = 0; dia < 7; dia++) {
      // 0 = lunes … 6 = domingo
      const fechaTexto = aTextoFecha(sumarDias(inicio, semana * 7 + dia));
      // En texto "AAAA-MM-DD" el orden alfabético coincide con el
      // cronológico, así que comparar así es seguro (nada de UTC).
      if (fechaTexto > hoy) {
        columna.push({ fecha: fechaTexto, estado: "futuro", minutos: 0 });
      } else {
        const total = minutos[fechaTexto] || 0; // sin sesión = 0 (CL-1)
        const nivel = nivelDeIntensidad(total);
        columna.push({
          fecha: fechaTexto,
          estado: nivel === 0 ? "vacio" : "nivel" + nivel,
          minutos: total,
        });
      }
    }
    mapa.push(columna);
  }
  return mapa; // se calcula al vuelo; nunca se guarda (RF-4)
}

// Nombres de días de la semana y meses en arrays propios (decisión D6
// del plan): los datos locales del navegador pueden variar (p. ej.
// "mar." con punto) y así el texto sale siempre con el formato exacto
// de la spec. Índice 0 = lunes…6 = domingo, como en el mapa.
const DIAS_SEMANA = ["lun", "mar", "mié", "jue", "vie", "sáb", "dom"];
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

// Construye el texto del aviso (tooltip) de una celda del mapa (RF-3):
// "mar 29 dic: 45 min" si hay sesiones, "lun 22 dic: sin sesiones" si
// el día está vacío y "" en días futuros (no se muestra ningún aviso).
// El año solo se añade cuando no es el año actual, para no llenar el
// texto con información obvia.
function textoTooltip(celda, anioActual) {
  if (celda.estado === "futuro") {
    return ""; // días futuros: ningún aviso (RF-3)
  }
  const fecha = desdeTextoFecha(celda.fecha); // fecha local, nada de UTC
  // getDay(): domingo = 0, lunes = 1… Como el array empieza en lunes,
  // se corre el índice un puesto.
  const dia = DIAS_SEMANA[(fecha.getDay() + 6) % 7];
  const mes = MESES[fecha.getMonth()];
  let partes = `${dia} ${fecha.getDate()} ${mes}`;
  if (fecha.getFullYear() !== anioActual) {
    partes += ` ${fecha.getFullYear()}`; // año distinto → se incluye
  }
  if (celda.estado === "vacio") {
    return partes + ": sin sesiones";
  }
  return partes + ": " + celda.minutos + " min";
}

// Valida el objetivo semanal (spec 002, RF-1): true solo si el
// valor es un entero entre 1 y 10080 minutos (una semana entera),
// ambos inclusive (CL-10). Acepta strings porque el valor llega de
// un input o de localStorage, y los convierte con Number ("" → 0,
// "abc" → NaN). Cualquier basura devuelve false sin lanzar
// errores: decimales, cero, negativos, fuera de rango, null,
// undefined u objetos (CL-7).
function objetivoEsValido(valor) {
  const numero = Number(valor);
  return Number.isInteger(numero) && numero >= 1 && numero <= 10080;
}

// Porcentaje del objetivo semanal completado (spec 002, RF-4):
// minutos hechos entre objetivo, redondeado a entero. Puede pasar
// de 100 al superarlo (CL-4). Defensivo: si el objetivo no es un
// entero mayor o igual que 1, devuelve 0 sin lanzar errores (la app
// valida el objetivo antes con objetivoEsValido, pero la función
// nunca debe romperse).
function porcentajeDeProgreso(minutosHechos, objetivo) {
  if (!Number.isInteger(objetivo) || objetivo < 1) {
    return 0;
  }
  return Math.round((minutosHechos / objetivo) * 100);
}

// Minutos que faltan para cumplir el objetivo (spec 002, RF-4):
// el objetivo menos los minutos hechos, con suelo 0. Al superarlo
// devuelve 0, nunca un negativo (CL-4).
function minutosRestantes(minutosHechos, objetivo) {
  return Math.max(0, objetivo - minutosHechos);
}

// ¿El objetivo semanal está cumplido? (spec 002, RF-5) Usa >=, así
// que igualar el objetivo cuenta como cumplido (CL-3) y superarlo
// también (CL-4). No muta nada: solo compara los números recibidos.
function objetivoCumplido(minutosHechos, objetivo) {
  return minutosHechos >= objetivo;
}

// Texto de progreso del objetivo semanal (spec 002, RF-4): el formato
// exacto que se pinta en la tarjeta es "60 de 100 min · 60 %". Se apoya
// en porcentajeDeProgreso para el porcentaje, que puede superar 100 al
// pasarse del objetivo (CL-4); con 0 minutos sale "0 de X min · 0 %".
function progresoTexto(minutosHechos, objetivo) {
  const porcentaje = porcentajeDeProgreso(minutosHechos, objetivo);
  return `${minutosHechos} de ${objetivo} min · ${porcentaje} %`;
}

/* ---------- Exportar solo para los tests ---------- */

// En el navegador "module" no existe, así que esta parte se
// ignora. En Node (node --test) permite importar las funciones.
if (typeof module !== "undefined") {
  module.exports = {
    aTextoFecha,
    desdeTextoFecha,
    fechaEsValida,
    lunesDe,
    sumarDias,
    minutosPorDia,
    nivelDeIntensidad,
    construirMapa,
    textoTooltip,
    objetivoEsValido,
    porcentajeDeProgreso,
    minutosRestantes,
    objetivoCumplido,
    progresoTexto,
  };
}