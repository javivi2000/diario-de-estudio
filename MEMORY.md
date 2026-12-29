# MEMORY.md — Diario de Estudio
Memoria del proyecto entre sesiones. Máximo ~50 líneas: resume o elimina lo que ya no
aporte.
## Estado actual
- v3 funcionando: registrar sesiones (fecha, tema, minutos), racha actual, mejor
  racha histórica, total de minutos de la semana (lunes a domingo) y lista de sesiones.
- Datos en localStorage.
## Decisiones (y por qué)
- Sin backend ni dependencias: cualquiera debe poder abrirlo con doble clic.
- Fecha editable en el formulario: permite registrar días pasados y ver la racha crecer.
- La mejor racha se deriva de las sesiones y se calcula al vuelo, no se guarda:
  sin migraciones ni riesgo de perder datos si cambia el formato.
- El total semanal (lunes a domingo) sigue la misma idea: se recalcula en cada pintado
  y nunca se guarda.
## Aprendizajes y errores a evitar
- El `cscript //E:JScript` de Windows es muy viejo: no entiende `Set`, `const`,
  flechas, ni métodos como `filter`/`indexOf`/`sort` en arrays. Para probar lógica
  hay que reescribirla en ES5 puro.
- La documentación se puede desincronizar del código: la clave y los campos de
  localStorage de `AGENTS.md` estaban mal (decían `diario-estudio-sesiones` y campos
  en inglés). Corregido el 29/12/2026; ante la duda, fidarse de `app.js`.
## Próximos pasos
- (vacío por ahora) 

