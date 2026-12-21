# Issues del plugin

Lo encontrado y no arreglado en el cambio en que apareció. Los IDs van con
`I-`, como en un proyecto: son de este repo, y ningún archivo que el plugin
lleva a un proyecto los cita. El formato es el de
`plugins/frontend-standards/rules/base/common/docs.md`.

## Abiertos

### 🟡 I-4 · `adopt` no se ha vuelto a correr entera desde E-29

- **Dónde:** `skills/adopt/SKILL.md`; E-29 a E-36.
- **Qué pasa y cómo se reproduce:** el orden nuevo de commits, la comparación
  de reglas, el contador de `bemit`, el hook de E-33, el formateo previo de
  E-35 y la lista de pendientes de E-36 tienen sus pruebas, y los commits se
  repitieron a mano en los clones de los pilotos. Ninguna sesión ha seguido la
  skill completa con esos cambios.
- **Qué se decidió:** nada todavía. Pide una adopción entera en un clon.

## Resueltos

- I-7 · La sección 5 de `TESTING.md` y las rules base no decían lo mismo
  (simulación, E2E, pipeline, inestables y cuál manda) — E-38: manda
  `TESTING.md`, y `vue/unit-tests.md` simula la red con MSW, 2026-12-21
- I-2 · Los `allow` que escribe `adopt` no se habían visto conceder nada — sin
  cambio en el plugin: Claude Code ignora los `allow` de un proyecto cuya
  carpeta no es de confianza; con el clon de confianza, `npm run typecheck` y
  `npm run lint*` pasaron, `.env` y un comando fuera de las listas se negaron,
  2026-12-17
- I-3 · `adopt` no decía cómo lee el git local `.git-blame-ignore-revs` —
  E-34: tras el commit que crea el archivo, `adopt` propone
  `git config blame.ignoreRevsFile` en el clon, y la sección Git de la
  plantilla de `CLAUDE.md` lo pide a cada clon, 2026-12-18
- I-1 · Un pre-commit propio con `prettier --write` metía formato en los
  commits de deuda — E-35: con un pre-commit propio que formatea, el orden de
  imports, el formateo y su SHA van antes de la adopción; en el clon del
  piloto React, con ese pre-commit simulado, los commits de deuda salieron sin
  formato ajeno. Lo del pre-commit del plugin tras rechazar el formateo pasa a
  I-5, y lo del lint en rojo, a I-6, 2026-12-18
- I-5 · `adopt` no decía qué pasa si la persona rechaza el commit de formato —
  E-36: los archivos sin formato van a la lista de pendientes de
  `.prettierignore`; `format:check` queda en verde y el pre-commit no los
  formatea, 2026-12-18
- I-6 · Con el lint en rojo, un pre-commit propio que formatea volvía a meter
  formato en la deuda — E-36: el orden de E-25 tampoco servía; `adopt` corre
  los linters del pre-commit sin `--fix` sobre la lista, aparta en la lista de
  pendientes los archivos con hallazgos y comprueba que el pre-commit no cambió
  nada en el commit de formato, 2026-12-18
