# Constitución — Diario de Estudio

1. **Stack puro**: solo HTML, CSS y JavaScript sin librerías, npm, bundler ni build;
   la app debe funcionar abriendo `index.html` con doble clic (`file://`).
2. **La spec manda**: `AGENTS.md` y esta constitución definen las reglas; cada
   funcionalidad se escribe antes en `specs/NNN-nombre/` y se arregla junto al código.
3. **Lógica separada de interfaz**: los cálculos (fechas, racha, semana, mes) son
   funciones que no tocan el DOM; pintar solo muestra sus resultados.
4. **Verificación sin dependencias**: la lógica con `node --test`; la app con el
   MCP de Chrome DevTools (funcionalidad, consola y móvil 375px); jamás instalar tests.
5. **Los datos del usuario son sagrados**: no romper el formato de
   `diarioDeEstudio.sesiones`; los valores derivados (mejor racha, semana, mes) se
   calculan al vuelo y nunca se guardan.
6. **Español en todo**: textos de la interfaz, comentarios, nombres del código y
   commits en español; código entendible por quien empieza a programar.
