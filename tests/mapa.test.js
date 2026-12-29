/* =============================================
    Tests de la lógica pura del mapa de calor.
    Se ejecutan con: node --test
    Solo usan lo que Node incluye (node:test y
    node:assert/strict): sin dependencias.
    ============================================= */

const test = require("node:test");
const assert = require("node:assert/strict");

// Las funciones viven en logica.js (funciones puras, sin DOM).
const {
  fechaEsValida,
  sumarDias,
  desdeTextoFecha,
  aTextoFecha,
  minutosPorDia,
  nivelDeIntensidad,
  construirMapa,
  textoTooltip,
} = require("../logica.js");

/* ---------- Tarea T1: utilidades de fecha ---------- */

// Caso 12: fechaEsValida acepta fechas reales y rechaza las
// inválidas, sea cual sea su origen (datos corruptos de
// localStorage, CL-8).
test("Caso 12: fechaEsValida acepta fechas reales y rechaza inválidas", () => {
  assert.equal(fechaEsValida("2026-12-29"), true);
  assert.equal(fechaEsValida("2024-02-29"), true); // año bisiesto
  assert.equal(fechaEsValida("2026-13-99"), false); // mes y día imposibles
  assert.equal(fechaEsValida("2026-02-30"), false); // febrero no tiene día 30
  assert.equal(fechaEsValida("2025-02-29"), false); // 2025 no es bisiesto
  assert.equal(fechaEsValida("abc"), false);
  assert.equal(fechaEsValida(""), false);
});

// Caso 9: sumarDias avanza en días de calendario locales,
// cruzando el cambio de hora sin saltarse ni repetir días.
// En 2026 el horario de verano de Europa termina el domingo
// 25 de octubre (los relojes retroceden una hora).
test("Caso 9: sumarDias da días de calendario consecutivos cruzando el cambio de hora", () => {
  const diasEsperados = [
    "2026-10-24",
    "2026-10-25", // noche en la que se atrasan los relojes
    "2026-10-26",
    "2026-10-27",
    "2026-10-28",
    "2026-10-29",
  ];

  let fecha = desdeTextoFecha("2026-10-24");
  for (const esperado of diasEsperados) {
    assert.equal(aTextoFecha(fecha), esperado);
    fecha = sumarDias(fecha, 1);
  }

  // También hacia atrás, cruzando el inicio del horario de
  // verano (último domingo de marzo: el 29/03/2026).
  assert.equal(aTextoFecha(sumarDias(desdeTextoFecha("2026-03-29"), -1)), "2026-03-28");

  // sumarDias no muta la fecha de entrada.
  const original = desdeTextoFecha("2026-10-24");
  sumarDias(original, 1);
  assert.equal(aTextoFecha(original), "2026-10-24");
});

/* ---------- Tarea T2: sumas por día y niveles ---------- */

// Caso 3: los umbrales fijos confirmados en la spec.
// 0 → vacío; 1–30 → nivel 1; 31–60 → nivel 2;
// 61–120 → nivel 3; más de 120 → nivel 4.
test("Caso 3: nivelDeIntensidad aplica los umbrales fijos", () => {
  assert.equal(nivelDeIntensidad(0), 0);
  assert.equal(nivelDeIntensidad(1), 1);
  assert.equal(nivelDeIntensidad(30), 1); // el 30 aún es nivel 1
  assert.equal(nivelDeIntensidad(31), 2);
  assert.equal(nivelDeIntensidad(60), 2); // el 60 aún es nivel 2
  assert.equal(nivelDeIntensidad(61), 3);
  assert.equal(nivelDeIntensidad(120), 3); // el 120 aún es nivel 3
  assert.equal(nivelDeIntensidad(121), 4);
  assert.equal(nivelDeIntensidad(500), 4);
});

// Caso 4: varias sesiones el mismo día suman sus minutos
// (20 + 15 = 35 → nivel 2, porque 35 cae en el tramo 31–60).
// Ojo: el caso 4 del plan decía "nivel1", pero contradice los
// umbrales de la spec (31–60 → nivel 2); aquí manda la spec.
test("Caso 4: dos sesiones del mismo día suman sus minutos", () => {
  const sesiones = [
    { id: 1, fecha: "2026-12-29", tema: "A", minutos: 20 },
    { id: 2, fecha: "2026-12-29", tema: "B", minutos: 15 },
    { id: 3, fecha: "2026-12-28", tema: "C", minutos: 45 },
  ];
  const totales = minutosPorDia(sesiones);
  assert.equal(totales["2026-12-29"], 35);
  assert.equal(totales["2026-12-28"], 45);
  assert.equal(nivelDeIntensidad(totales["2026-12-29"]), 2);
});

// Caso 5: las sesiones corruptas se ignoran sin fallar
// (CL-8): fecha inventada, minutos negativos, no numéricos
// o null. Las válidas del mismo día siguen contando y la
// lista de entrada se queda intacta.
test("Caso 5: minutosPorDia ignora sesiones corruptas sin fallar", () => {
  const sesiones = [
    { id: 1, fecha: "2026-13-99", tema: "imposible", minutos: 30 },
    { id: 2, fecha: "2026-02-30", tema: "febrero falso", minutos: 30 },
    { id: 3, fecha: "2026-12-29", tema: "negativos", minutos: -5 },
    { id: 4, fecha: "2026-12-29", tema: "texto", minutos: "abc" },
    { id: 5, fecha: "2026-12-29", tema: "null", minutos: null },
    { id: 6, fecha: "2026-12-29", tema: "buena", minutos: 25 },
  ];
  const copiaAntes = JSON.parse(JSON.stringify(sesiones));

  const totales = minutosPorDia(sesiones);

  // Solo cuenta la sesión buena del 29:
  assert.equal(totales["2026-12-29"], 25);
  assert.equal(Object.keys(totales).length, 1);
  // La entrada no se ha modificado.
  assert.deepEqual(sesiones, copiaAntes);
});

// Caso 6: un día con 0 minutos no genera intensidad
// (en la cuadrícula se verá como "vacio", CL-4).
test("Caso 6: los minutos 0 suman sin efecto", () => {
  const sesiones = [{ id: 1, fecha: "2026-12-29", tema: "cero", minutos: 0 }];
  const totales = minutosPorDia(sesiones);
  const totalDelDia = totales["2026-12-29"] || 0;
  assert.equal(totalDelDia, 0);
  assert.equal(nivelDeIntensidad(totalDelDia), 0);
});

/* ---------- Tarea T3: construcción del mapa ---------- */

// Caso 1: 84 celdas en 12 columnas (semanas) de 7 días, desde el
// lunes de hace 11 semanas hasta el domingo de la semana actual.
// Solo las fechas posteriores a hoy son "futuro" (RF-1).
test("Caso 1: construirMapa genera 84 celdas con los límites correctos", () => {
  const mapa = construirMapa([], "2026-12-30"); // miércoles

  // 12 columnas (semanas) con 7 días cada una (lunes a domingo).
  assert.equal(mapa.length, 12);
  for (const columna of mapa) {
    assert.equal(columna.length, 7);
  }

  // Primera celda: lunes de hace 11 semanas (28/12/2026 − 77 días)
  // y su domingo de esa misma semana.
  assert.equal(mapa[0][0].fecha, "2026-10-12");
  assert.equal(mapa[0][6].fecha, "2026-10-18");

  // Última celda: domingo de la semana actual (hoy es miércoles).
  assert.equal(mapa[11][6].fecha, "2027-01-03");

  // Hoy cae en la última columna, en el hueco del miércoles.
  assert.equal(mapa[11][2].fecha, "2026-12-30");

  // Solo lo posterior a hoy es "futuro": del 31/12 al 03/01 (4
  // celdas). Todo lo demás es "vacio" porque no hay sesiones.
  let futuros = 0;
  for (const columna of mapa) {
    for (const celda of columna) {
      if (celda.fecha > "2026-12-30") {
        assert.equal(celda.estado, "futuro", `celda futura ${celda.fecha}`);
        futuros++;
      } else {
        assert.equal(celda.estado, "vacio", `celda ${celda.fecha}`);
        assert.equal(celda.minutos, 0);
      }
    }
  }
  assert.equal(futuros, 4);
});

// Caso 2: si hoy es lunes, la última columna tiene justo 1 día no
// futuro (hoy) y los otros 6 son "futuro" (CL-6).
test("Caso 2: hoy lunes deja la última columna con 6 días futuros", () => {
  const mapa = construirMapa([], "2027-01-04"); // lunes

  const ultimaColumna = mapa[11];
  assert.equal(ultimaColumna[0].fecha, "2027-01-04"); // hoy, lunes
  assert.notEqual(ultimaColumna[0].estado, "futuro");
  for (let dia = 1; dia <= 6; dia++) {
    assert.equal(ultimaColumna[dia].estado, "futuro");
  }
});

// Caso 7: una sesión de hace 90 días queda fuera del rango de 12
// semanas y no debe aparecer en ninguna celda (CL-2).
test("Caso 7: una sesión fuera de rango no afecta al mapa", () => {
  const hoy = "2026-12-30";
  const sesiones = [
    { id: 1, fecha: "2026-10-01", tema: "antigua", minutos: 60 },
  ];
  const mapa = construirMapa(sesiones, hoy);

  for (const columna of mapa) {
    for (const celda of columna) {
      assert.notEqual(celda.fecha, "2026-10-01");
      if (celda.estado !== "futuro") {
        assert.equal(celda.estado, "vacio");
        assert.equal(celda.minutos, 0);
      }
    }
  }
});

// Caso 8: a principios de enero el rango todavía cubre días de
// diciembre del año anterior; una sesión del 28/12 pinta su nivel
// (CL-5). 45 minutos caen en el tramo 31–60 → nivel 2.
test("Caso 8: el mapa cruza el cambio de año", () => {
  const sesiones = [
    { id: 1, fecha: "2026-12-28", tema: "fin de año", minutos: 45 },
  ];
  const mapa = construirMapa(sesiones, "2027-01-05"); // martes

  // 28/12/2026 es el lunes de la columna 10 (el rango empieza el
  // 19/10/2026, y 28/12 − 19/10 = 70 días = 10 semanas).
  assert.equal(mapa[10][0].fecha, "2026-12-28");
  assert.equal(mapa[10][0].estado, "nivel2");
  assert.equal(mapa[10][0].minutos, 45);

  // La última columna ya está en enero de 2027.
  assert.equal(mapa[11][0].fecha, "2027-01-04");
});

// Caso 10: texto del tooltip (RF-3). Con sesiones → "mar 29 dic: 45 min";
// si el año no es el actual se añade; día vacío → "lun 22 dic: sin
// sesiones"; día futuro → cadena vacía (sin aviso).
test("Caso 10: textoTooltip formatea el aviso de cada celda", () => {
  // Día con sesiones, mismo año que anioActual (29/12/2026 es martes).
  assert.equal(
    textoTooltip({ fecha: "2026-12-29", estado: "nivel2", minutos: 45 }, 2026),
    "mar 29 dic: 45 min"
  );

  // Día con sesiones de otro año: se incluye el año.
  // (22/12/2025 fue lunes.)
  assert.equal(
    textoTooltip({ fecha: "2025-12-22", estado: "vacio", minutos: 0 }, 2026),
    "lun 22 dic 2025: sin sesiones"
  );

  // Día futuro: ningún aviso.
  assert.equal(
    textoTooltip({ fecha: "2027-01-01", estado: "futuro", minutos: 0 }, 2026),
    ""
  );
});

// Caso 11: pureza — construirMapa (y minutosPorDia) no modifican
// el array de sesiones recibido (constitución, CF-3).
test("Caso 11: construirMapa no muta las sesiones recibidas", () => {
  const sesiones = [
    { id: 1, fecha: "2026-12-29", tema: "A", minutos: 45 },
    { id: 2, fecha: "2026-12-30", tema: "B", minutos: "roto" },
  ];
  const copiaAntes = JSON.parse(JSON.stringify(sesiones));

  construirMapa(sesiones, "2026-12-30");
  minutosPorDia(sesiones);

  assert.deepEqual(sesiones, copiaAntes);
});