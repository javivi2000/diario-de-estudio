# MEMORY.md — Diario de Estudio
Memoria del proyecto entre sesiones. Breve: resume o elimina lo que no aporte.

## Estado actual
- App funcionando: sesiones, racha actual/mejor, total semanal (lun–dom), días del
  mes, mapa de calor y objetivo semanal. Datos en localStorage, derivados al vuelo.
  Estilo "cuaderno de estudio" (variables `:root` de styles.css).
- Spec 001 `specs/001-heat-map/` **implementada** (29/12/2026): mapa de calor.
- Spec 002 `specs/002-objetivo-semanal/` **implementada, verificada y commiteada/pusheada**
  (`b15bbf0`, 31/12/2026): objetivo semanal en "Esta semana" + accesibilidad (RNR-6/7/8).
- Claves localStorage: `diarioDeEstudio.sesiones` y `diarioDeEstudio.objetivo`
  (entero 1–10080 min, opcional; ausente o corrupto → "sin objetivo" sin errores).
- 31/12/2026: borrado `diarioDeEstudio.objetivo` a petición del usuario → la app arranca
  en "sin objetivo"; las 16 sesiones de prueba siguen en localStorage.
- Constitución en `docs/constitution.md`. GitHub: javivi2000/diario-de-estudio
  (rama `main`, remoto SSH).

## Decisiones de la spec 002 (plan.md)
- r1 (D1–D7): lógica en `logica.js`; reutilizar `minutosDeEstaSemana()`;
  miniformulario en la tarjeta; barra `div` con % topado a 100; `pintarTodo()`
  al instante; valor corrupto → "sin objetivo" silencioso; `try/catch` al guardar.
- D8. Regiones vivas con ARIA estático en el HTML (`aria-live="polite"` + `aria-atomic`,
  `role="alert"` en el error): ninguna región paralela; conmutar `hidden` ya es la mutación.
- D9. Helper único `actualizarAsociacionError()`: sincroniza `aria-invalid`/`aria-describedby`
  con la visibilidad de `objetivoError.hidden` tras cada conmutación (a mano se desincronizaría).
- D10. Oscurecer solo `--barra-fondo` y `--barra-relleno`: con un ámbar único
  los tres 3:1 son matemáticamente imposibles; `--mapa-*` queda fuera de alcance
  (la spec 001 no se toca).

## Verificación (r2, CF-6)
- Árbol de accesibilidad en los tres estados (progreso, error, felicitación):
  los atributos aparecen y desaparecen en el momento correcto.
- Contraste ≥3:1 medido en navegador: 3.93:1 (relleno vs pista), 14.98:1 (relleno vs
  tarjeta), 3.81:1 (pista vs tarjeta). Colores: `--barra-fondo: #8a8272`, `--barra-relleno: #451a03`.
- El mapa de calor queda fuera de cambios de color (`--mapa-nivel3: #f0b429`).
- `node --test` desde la raíz → 18/18 verde (r2 no toca lógica ni tests).
- Node.js v26.15.1 (LTS); sin package.json; `.js` = CommonJS.

## Aprendizajes y errores a evitar
- Fechas SIEMPRE locales: nada de `toISOString()` ni `new Date("AAAA-MM-DD")`
  (UTC desplaza el día). Comparar fechas como texto "AAAA-MM-DD" es seguro.
- La lógica del objetivo no toca `diarioDeEstudio.sesiones`: clave separada y
  validación con `objetivoEsValido` antes de adoptar.
- No marcar tareas ni MEMORY como "hechas" antes de implementarlas.
- La documentación puede desincronizarse; ante la duda, fidarse de `app.js`.

## Pendientes opcionales
- Borrar las sesiones de prueba «Racha de 15 dias» (ids 900000000201–900000000214).
- Extraer la lógica de racha a `logica.js` con tests (hoy vive en `app.js`).
- Decidir la persistencia JSON de los datos (exportar/importar) — sin decisión del usuario.