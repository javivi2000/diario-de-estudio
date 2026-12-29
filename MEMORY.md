# MEMORY.md — Diario de Estudio
Memoria del proyecto entre sesiones. Máximo ~50 líneas: resume o elimina lo que ya no
aporte.
## Estado actual
- v4 funcionando: registrar sesiones (fecha, tema, minutos), racha actual, mejor
  racha histórica, total de minutos de la semana (lunes a domingo), días estudiados
  este mes y lista de sesiones.
- Datos en localStorage.
- Rediseño visual "cuaderno de estudio" (29/12/2026): papel cálido, tinta
  azul-negro, acento resaltador amarillo y Georgia para títulos/cifras. Los
  colores viven en variables `:root` de styles.css; el HTML no cambió.
- Proyecto en GitHub: github.com/javivi2000/diario-de-estudio (rama `main`,
  remoto por SSH).
## Decisiones (y por qué)
- Sin backend ni dependencias: cualquiera debe poder abrirlo con doble clic.
- Fecha editable en el formulario: permite registrar días pasados y ver la racha crecer.
- La mejor racha se deriva de las sesiones y se calcula al vuelo, no se guarda:
  sin migraciones ni riesgo de perder datos si cambia el formato.
- El total semanal (lunes a domingo) sigue la misma idea: se recalcula en cada pintado
  y nunca se guarda.
- Los días del mes (desde el día 1 hasta hoy) usan el mismo patrón: se derivan de
  `sesiones` con el prefijo "AAAA-MM" de hoy y se recalculan en cada pintado.
- Git se conecta por SSH, no por HTTPS: el Smart App Control de Windows bloquea
  `git-remote-https.exe` (DLL sin la firma exigida). Clave en
  `~/.ssh/github_javivi2000` y config en `~/.ssh/config`.
## Equipo
- Node.js v26.15.1 (LTS) + npm/npx 11.21.3 instalados el 29/12/2026 en
  `C:\Program Files\nodejs` (instalación global, NO añade dependencias al
  proyecto, que sigue sin npm ni build).
- Ejecución de PowerShell: `RemoteSigned` en CurrentUser (necesario para que
  los shims .ps1 de npm/npx funcionen).

## Aprendizajes y errores a evitar
- El `cscript //E:JScript` de Windows es muy viejo: no entiende `Set`, `const`,
  flechas, ni métodos como `filter`/`indexOf`/`sort` en arrays. Para probar lógica
  hay que reescribirla en ES5 puro.
- La documentación se puede desincronizar del código: la clave y los campos de
  localStorage de `AGENTS.md` estaban mal (decían `diario-estudio-sesiones` y campos
  en inglés). Corregido el 29/12/2026; ante la duda, fidarse de `app.js`.
## Próximos pasos
- (vacío por ahora) 

