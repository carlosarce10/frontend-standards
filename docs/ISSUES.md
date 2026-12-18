# Issues del plugin

Lo encontrado y no arreglado en el cambio en que apareció. Los IDs van con
`I-`, como en un proyecto: son de este repo, y ningún archivo que el plugin
lleva a un proyecto los cita. El formato es el de
`plugins/frontend-standards/rules/base/common/docs.md`.

## Abiertos

### 🟡 I-1 · Un pre-commit propio con `prettier --write` mete formato en los commits de deuda

- **Dónde:** `skills/adopt/SKILL.md` («Commits»); E-25, E-29 y E-33.
- **Qué pasa y cómo se reproduce:** en un proyecto que ya tiene un pre-commit
  que formatea (lint-staged con `prettier --write`), cada commit de deuda
  formatea entero los archivos que toca, y `git blame` da ese formato a un
  commit que no se ignora. Se vio en el piloto Vue con el orden de imports,
  antes de E-29: reordenó 3 de los 4 archivos de un commit. Con un repo sin
  formatear, medido el 2026-12-18 en el clon del piloto React (25 archivos sin
  formatear, `lint-staged` del stack puesto como si fuera del proyecto, sin el
  orden de imports): repetidos por el pre-commit, los dos commits de deuda
  formatearon entero 5 de sus 10 archivos, 70 líneas añadidas y 13 quitadas
  que no son de la deuda. Probado también formatear antes del commit de la
  adopción, cuando el pre-commit aún corre las reglas de antes (el mismo
  `lint-staged` sin Stylelint, que el proyecto no tenía, y con oxlint en verde):
  el commit de formato pasó por él y los de deuda salieron iguales a los
  originales y pasaron el pre-commit con las reglas nuevas. En esa prueba el
  commit de la adopción entró sin pre-commit, y no se midió dónde va el orden
  de imports ni si pide un segundo commit de formato. El hook del plugin ya no lo
  hace (E-33); el pre-commit es del proyecto. Pasa igual con el pre-commit que
  propone el plugin (`lint-staged` de `stacks/*/package-scripts.json`) si la
  persona rechaza el commit de formato: desde entonces formatea entero cada
  archivo que entra en un commit.
- **Qué se decidió:** nada todavía. Formatear antes de la deuda lo impide E-25.

### 🟡 I-4 · `adopt` no se ha vuelto a correr entera desde E-29

- **Dónde:** `skills/adopt/SKILL.md`; E-29 a E-34.
- **Qué pasa y cómo se reproduce:** el orden nuevo de commits, la comparación
  de reglas, el contador de `bemit` y el hook de E-33 tienen sus pruebas, y los
  commits se repitieron a mano en los clones de los pilotos. Ninguna sesión ha
  seguido la skill completa con esos cambios.
- **Qué se decidió:** nada todavía. Pide una adopción entera en un clon.

### 🟡 I-5 · `adopt` no dice qué pasa si la persona rechaza el commit de formato

- **Dónde:** `skills/adopt/SKILL.md` (paso 10 y «Commits», el formateo); E-25 y
  E-31.
- **Qué pasa y cómo se reproduce:** `format:check` entra en `verify` desde el
  paquete del stack. Si el proyecto no lo tenía o lo tenía en verde y la
  persona rechaza el formateo (o el de después del orden de imports), queda en
  rojo, y E-25 no deja integrar con un paso nuevo de `verify` en rojo. E-31 sólo
  deja integrar sin pagar la deuda de `bemit`. Visto leyendo la skill; no se ha
  dado en un piloto.
- **Qué se decidió:** nada todavía.

## Resueltos

- I-2 · Los `allow` que escribe `adopt` no se habían visto conceder nada — sin
  cambio en el plugin: Claude Code ignora los `allow` de un proyecto cuya
  carpeta no es de confianza; con el clon de confianza, `npm run typecheck` y
  `npm run lint*` pasaron, `.env` y un comando fuera de las listas se negaron,
  2026-12-17
- I-3 · `adopt` no decía cómo lee el git local `.git-blame-ignore-revs` —
  E-34: tras el commit que crea el archivo, `adopt` propone
  `git config blame.ignoreRevsFile` en el clon, y la sección Git de la
  plantilla de `CLAUDE.md` lo pide a cada clon, 2026-12-18
