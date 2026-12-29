# MEMORY.md — Diario de Estudio
Memoria del proyecto entre sesiones. Breve (~50 líneas): resume o elimina lo que no
aporte.

## Estado actual
- App funcionando: registrar sesiones (fecha, tema, minutos), racha actual, mejor
  racha, total semanal (lun–dom), días del mes y lista. Datos en localStorage
  (`diarioDeEstudio.sesiones`), todo al vuelo. Estilo "cuaderno de estudio":
  colores en variables `:root` de styles.css.
- Spec 001 `specs/001-heat-map/` **implementada** (29/12/2026): mapa de calor de
  12 semanas, umbrales fijos (1–30/31–60/61–120/>120 min), seis aspectos visuales,
  tooltip solo informativo. Lógica pura en `logica.js` + tests en
  `tests/mapa.test.js` (12 casos, verde). Tareas T1–T7 todas hechas; detalle en
  `specs/001-heat-map/tasks.md`.
- Mapa: cuadrícula pintada por `pintarMapa()`; tooltip con eventos delegados en
  `#mapaCalor` (`position: fixed` dentro del viewport, futuros son no-op);
  leyenda estática `p.mapa-leyenda` que reutiliza las clases `.celda--nivel1…4`
  (D7: los colores nunca se desincronizan). Validación final con Chrome
  DevTools: seis aspectos distinguibles en 375 px sin overflow, consola limpia y
  registrar → el mapa se actualiza sin recargar.
- Constitución en `docs/constitution.md` (6 principios: stack puro, spec manda,
  lógica/DOM separados, verificación con tests + Chrome DevTools, datos del
  usuario intactos, español en todo).
- GitHub: javivi2000/diario-de-estudio (rama `main`, remoto SSH). Spec 001
  commiteada y pusheada (d01bd68 + tooling 291b3be, 29/12/2026).

## Decisiones (y por qué)
- Sin backend ni dependencias: cualquiera debe poder abrirlo con doble clic.
- La mejor racha, el total semanal y los días del mes se derivan de `sesiones` y
  se calculan al vuelo, nunca se guarda: sin migraciones ni riesgo de perder datos.
- El tooltip es un div propio (no `title`) con eventos delegados en el contenedor
  del mapa: estilo, control táctil y un solo listener para 84 celdas (D2/D3/D5).
- Git por SSH, no HTTPS: el Smart App Control de Windows bloquea
  `git-remote-https.exe`. Clave en `~/.ssh/github_javivi2000`.
- El caso 4 del plan de tests decía "35 → nivel1" pero la spec manda 31–60 →
  nivel 2; el test sigue a la spec (la spec manda).

## Equipo
- Node.js v26.15.1 (LTS) global; PowerShell `RemoteSigned` (CurrentUser).
- Tests: `node --test` desde la raíz del repo (sin package.json, .js = CommonJS;
  `logica.js` tiene guard CommonJS para ser importable sin DOM).

## Aprendizajes y errores a evitar
- Fechas SIEMPRE locales: nada de `toISOString()` ni `new Date("AAAA-MM-DD")`
  (desplazan el día por UTC). Comparar fechas como texto "AAAA-MM-DD" es seguro.
- `cscript //E:JScript` de Windows no entiende ES6: probar lógica con `node --test`.
- La documentación puede desincronizarse del código; ante la duda, fidarse de `app.js`.

## Próximos pasos
- Spec 001 completa, commiteada y pusheada en `main`. Pendiente opcional:
  borrar las 14 sesiones de prueba "Racha de 15 dias"
  (ids 900000000201–900000000214) si el usuario ya no las quiere.