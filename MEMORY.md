# MEMORY.md — Diario de Estudio
Memoria del proyecto entre sesiones. Breve (~50 líneas): resume o elimina lo que no
aporte.

## Estado actual
- App funcionando: sesiones, racha actual/mejor, total semanal (lun–dom), días del
  mes, mapa de calor y objetivo semanal. Datos en localStorage, derivados al vuelo.
  Estilo "cuaderno de estudio" (variables `:root` de styles.css).
- Spec 001 `specs/001-heat-map/` **implementada** (29/12/2026): mapa de calor de
  12 semanas. Commiteada y pusheada.
- Spec 002 `specs/002-objetivo-semanal/` **implementada, verificada y APROBADA
  por QA** (T1–T9, validación RF por RF del revisor, 30/12/2026): objetivo
  semanal en la tarjeta "Esta semana" (progreso texto + barra, felicitación al
  cumplir). Commiteada y pusheada en `main`.
- Claves localStorage: `diarioDeEstudio.sesiones` y `diarioDeEstudio.objetivo`
  (entero 1–10080 min, opcional; ausente o corrupto → "sin objetivo" sin errores).
- Constitución en `docs/constitution.md`. GitHub: javivi2000/diario-de-estudio
  (rama `main`, remoto SSH).

## Decisiones de la spec 002 (plan.md, D1–D7, con su porqué)
- D1. Lógica del objetivo en `logica.js` existente: reutiliza su guard CommonJS.
- D2. Reutilizar `minutosDeEstaSemana()` de `app.js` sin moverlo: una sola definición.
- D3. Edición con miniformulario en la tarjeta (no modal ni prompt): menos código.
- D4. Barra `div` con ancho en % topado a 100 % visual: `<progress>` no estiliza bien.
- D5. Actualización instantánea con `pintarTodo()`: recargar rompería RNR-2.
- D6. Valor corrupto → "sin objetivo" silencioso: un error al arrancar molestaría.
- D7. `try/catch` al leer/guardar: almacenamiento caído no rompe la app.

## Verificación y equipo
- Lógica: `node --test` desde la raíz → 18/18 verde (mapa + objetivo).
- App: MCP de Chrome DevTools — flujo completo, recarga y cierre-apertura
  (persistencia), valor corrupto → "sin objetivo", escritorio y móvil 375 px,
  consola limpia.
- Node.js v26.15.1 (LTS) global; PowerShell RemoteSigned. Sin package.json;
  `.js` = CommonJS y `logica.js` tiene guard CommonJS.

## Aprendizajes y errores a evitar
- Fechas SIEMPRE locales: nada de `toISOString()` ni `new Date("AAAA-MM-DD")`
  (UTC desplaza el día). Comparar fechas como texto "AAAA-MM-DD" es seguro.
- La lógica del objetivo no toca `diarioDeEstudio.sesiones`: clave separada y
  validación con `objetivoEsValido` antes de adoptar.
- No marcar tareas ni MEMORY como "hechas" antes de implementarlas.
- La documentación puede desincronizarse; ante la duda, fidarse de `app.js`.

## Pendientes opcionales
- Borrar las 14 sesiones de prueba "Racha de 15 dias" (ids
  900000000201–900000000214) si el usuario ya no las quiere.
- Extraer la lógica de racha a `logica.js` con tests (hoy vive en `app.js`).