# AGENTS.md — {{Nombre del proyecto}}

Instrucciones para agentes de código que no son Claude Code (Codex y
similares). **Las reglas están en `CLAUDE.md` y en `.claude/rules/`. Lee
`CLAUDE.md` entero y, antes de editar un archivo, cada rule cuyo `paths`
coincida con él.** Si algo de aquí choca con `CLAUDE.md`, gana `CLAUDE.md` o la
rule. Este archivo sólo añade la disciplina que se espera de un agente que
resuelve una tarea sin supervisión.

## 1. El alcance es la tarea

- Cambia sólo lo que pide la tarea: nada de refactors, renombres, reformateos
  ni «mejoras» de paso, aunque estén justificados.
- Lo que encuentres fuera de la tarea (un bug, una prueba rota, deuda) no se
  toca: se anota en «Fuera de alcance» del reporte y ahí acaba.
- Si la tarea es ambigua o contradice `CLAUDE.md` o una rule, detente y
  pregunta. No elijas en silencio.

## 2. Git

- **Ni commit, ni push, ni ramas.** Deja todo en el working tree.
- No borres ni sobrescribas archivos que no creaste en esta tarea.

## 3. Formato

- Nunca corras `npm run format` ni `prettier --write .`. Formatea sólo lo que
  tocaste, `npx prettier --write <archivo>…`, y sólo si el archivo ya estaba
  formateado antes de tu cambio.
{{si finDeLineaWindows}}
- Con `core.autocrlf=true`, en git los archivos están en LF y en disco en CRLF,
  y `npm run format:check` marca cientos de archivos. No es deuda: el CI (Linux)
  lo confirma. Si `npm run verify` falla en local sólo por eso, corre sus piezas
  por separado y `npx prettier --check <tus archivos>`.
{{fin}}

## 4. Antes de dar la tarea por resuelta

Lo que pide `CLAUDE.md` → «Antes de dar por terminado un cambio», y además:

- Un bug arreglado lleva una prueba que **falla sin el arreglo**. Compruébalo
  de verdad (quita el arreglo, corre la prueba, vuelve a ponerlo) y dilo.
{{si datos}}
- Una petición nueva añade su respuesta, también la vacía, a la red simulada de
  las pruebas.
{{fin}}
{{si backend}}
- La lógica de datos (resolver nombres, filtrar, ordenar) va en el backend, no
  en el componente.
{{fin}}
- Un tipo que se usa en más de un sitio se declara una vez, donde diga la
  estructura de `CLAUDE.md`, no escrito en línea.

## 5. El reporte final

Con estas secciones, en este orden:

1. **Cambios:** archivo por archivo, una línea cada uno.
2. **Criterios de aceptación:** cada criterio de la tarea, con ✅ o ❌ y dónde
   se cumple.
3. **Verificación:** cada comando que corriste y su resultado literal (número
   de pruebas, errores). Lo que no corriste va aquí como «no verificado».
4. **Fuera de alcance:** lo que viste y no tocaste.

No afirmes nada que no hayas comprobado con un comando o leyendo el código. Un
diagnóstico de causa necesita el comando que lo demuestra; si no lo tienes,
escribe «sin diagnosticar».
