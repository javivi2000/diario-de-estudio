/* =============================================
    Tests de la lógica pura del objetivo semanal
    (spec 002). Se ejecutan con: node --test.
    Solo usan lo que Node incluye (node:test y
    node:assert/strict): sin dependencias.
    ============================================= */

const test = require("node:test");
const assert = require("node:assert/strict");

// Las funciones viven en logica.js (funciones puras, sin DOM).
const {
  objetivoEsValido,
  porcentajeDeProgreso,
  minutosRestantes,
  objetivoCumplido,
  progresoTexto,
} = require("../logica.js");

/* ---------- Tarea T1: validación del objetivo ---------- */

// Caso 1 de la sección 6 del plan: objetivoEsValido devuelve true
// solo para enteros entre 1 y 10080 minutos (una semana), ambos
// inclusive. Acepta strings (vienen de un input o de localStorage)
// y los convierte; rechaza decimales, cero, negativos, fuera de
// rango y cualquier basura sin lanzar errores (CL-7).
test("Caso 1: objetivoEsValido acepta enteros 1–10080 y rechaza el resto", () => {
  // Acepta: los extremos del rango, un valor típico y strings
  // numéricos como llegan de un input o de localStorage.
  assert.equal(objetivoEsValido(1), true); // mínimo permitido (CL-10)
  assert.equal(objetivoEsValido(60), true);
  assert.equal(objetivoEsValido(10080), true); // máximo: 7 días × 24 h × 60 min
  assert.equal(objetivoEsValido("1"), true);
  assert.equal(objetivoEsValido("10080"), true);

  // Rechaza: cero, negativos, fuera de rango y decimales.
  assert.equal(objetivoEsValido(0), false); // 0 minutos no es un objetivo
  assert.equal(objetivoEsValido(-5), false);
  assert.equal(objetivoEsValido(10081), false); // un minuto más que el máximo
  assert.equal(objetivoEsValido(30.5), false); // los decimales no cuentan

  // Rechaza cualquier basura sin lanzar errores (CL-7).
  assert.equal(objetivoEsValido("abc"), false); // texto no numérico
  assert.equal(objetivoEsValido(""), false); // cadena vacía
  assert.equal(objetivoEsValido(null), false);
  assert.equal(objetivoEsValido(undefined), false);
  assert.equal(objetivoEsValido({}), false); // objetos, cualquier basura
});

/* ---------- Tarea T2: progreso y cumplimiento del objetivo ---------- */

// Caso 2 de la sección 6 del plan: el porcentaje se redondea a un
// entero y puede superar 100 al pasarse del objetivo (CL-4).
// Defensivo: si el objetivo no es un entero ≥ 1, devuelve 0 sin
// lanzar errores (la app valida antes, pero la función no debe
// romperse).
test("Caso 2: porcentajeDeProgreso devuelve el porcentaje redondeado", () => {
  assert.equal(porcentajeDeProgreso(0, 100), 0);
  assert.equal(porcentajeDeProgreso(60, 100), 60);
  assert.equal(porcentajeDeProgreso(100, 100), 100);
  assert.equal(porcentajeDeProgreso(130, 100), 130); // puede pasar de 100 (CL-4)

  // Redondeo a entero: 1/3 → 33,33… → 33; 2/3 → 66,67… → 67.
  assert.equal(porcentajeDeProgreso(1, 3), 33);
  assert.equal(porcentajeDeProgreso(2, 3), 67);

  // Objetivo inválido (cero o decimal) → 0 sin lanzar errores.
  assert.equal(porcentajeDeProgreso(60, 0), 0);
  assert.equal(porcentajeDeProgreso(60, 2.5), 0);
});

// Caso 3: el cumplimiento usa >=: igualar el objetivo cuenta como
// cumplido (CL-3) y superarlo también (CL-4). Si el usuario baja
// el objetivo por debajo de lo ya estudiado, sigue cumplido (CL-5).
test("Caso 3: objetivoCumplido cuenta la igualdad como cumplido", () => {
  assert.equal(objetivoCumplido(99, 100), false); // aún falta
  assert.equal(objetivoCumplido(100, 100), true); // la igualdad cuenta (CL-3)
  assert.equal(objetivoCumplido(130, 100), true); // superar también (CL-4)
  assert.equal(objetivoCumplido(0, 100), false); // nada hecho

  // Escenario CL-5: el usuario ya hizo 130 minutos y baja el
  // objetivo a 100; como 130 >= 100, sigue cumplido.
  assert.equal(objetivoCumplido(130, 100), true);
});

// Caso 4: los minutos restantes tienen suelo 0: al superar el
// objetivo devuelve 0, nunca un negativo (CL-4).
test("Caso 4: minutosRestantes nunca devuelve negativos", () => {
  assert.equal(minutosRestantes(60, 100), 40);
  assert.equal(minutosRestantes(0, 100), 100);
  assert.equal(minutosRestantes(130, 100), 0); // al superarlo → 0 (CL-4)
});

// Caso 5 de la sección 6 del plan: el texto de progreso (RF-4,
// RNR-3) con el formato exacto "X de Y min · Z %", apoyado en
// porcentajeDeProgreso. Con 0 minutos → "0 de X min · 0 %" (CL-1);
// al superarlo el porcentaje puede pasar de 100 (CL-4).
test("Caso 5: progresoTexto da el formato «60 de 100 min · 60 %»", () => {
  assert.equal(progresoTexto(60, 100), "60 de 100 min · 60 %");
  assert.equal(progresoTexto(0, 30), "0 de 30 min · 0 %"); // CL-1
  assert.equal(progresoTexto(130, 100), "130 de 100 min · 130 %"); // CL-4
});

// Caso 6: pureza — ninguna función muta sus argumentos
// (constitución 3 y 5; CF-3). Se comparan los valores antes y
// después de llamar a las funciones.
test("Caso 6: las funciones del objetivo no mutan sus argumentos", () => {
  let minutos = 60;
  let objetivo = 100;

  porcentajeDeProgreso(minutos, objetivo);
  minutosRestantes(minutos, objetivo);
  objetivoCumplido(minutos, objetivo);
  objetivoEsValido(minutos);

  assert.equal(minutos, 60);
  assert.equal(objetivo, 100);
});