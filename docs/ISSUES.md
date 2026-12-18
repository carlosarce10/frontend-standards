# Issues del plugin

Lo encontrado y no arreglado en el cambio en que apareció. Los IDs van con
`I-`, como en un proyecto: son de este repo, y ningún archivo que el plugin
lleva a un proyecto los cita. El formato es el de
`plugins/frontend-standards/rules/base/common/docs.md`.

## Abiertos

### 🟡 I-4 · `adopt` no se ha vuelto a correr entera desde E-29

- **Dónde:** `skills/adopt/SKILL.md`; E-29 a E-35.
- **Qué pasa y cómo se reproduce:** el orden nuevo de commits, la comparación
  de reglas, el contador de `bemit`, el hook de E-33 y el formateo previo de
  E-35 tienen sus pruebas, y los commits se repitieron a mano en los clones de
  los pilotos. Ninguna sesión ha seguido la skill completa con esos cambios.
- **Qué se decidió:** nada todavía. Pide una adopción entera en un clon.

### 🟡 I-5 · `adopt` no dice qué pasa si la persona rechaza el commit de formato

- **Dónde:** `skills/adopt/SKILL.md` (paso 10 y «Commits», el formateo); E-25 y
  E-31.
- **Qué pasa y cómo se reproduce:** `format:check` entra en `verify` desde el
  paquete del stack. Si el proyecto no lo tenía o lo tenía en verde y la
  persona rechaza el formateo (o el de después del orden de imports), queda en
  rojo, y E-25 no deja integrar con un paso nuevo de `verify` en rojo. E-31 sólo
  deja integrar sin pagar la deuda de `bemit`. Además, desde entonces el
  pre-commit que propone el plugin (`lint-staged` de
  `stacks/*/package-scripts.json`) formatea entero cada archivo que entra en un
  commit (venía de I-1). Visto leyendo la skill; no se ha dado en un piloto.
- **Qué se decidió:** nada todavía.

### 🟡 I-6 · Con el lint en rojo, un pre-commit propio que formatea vuelve a meter formato en la deuda

- **Dónde:** `skills/adopt/SKILL.md` («Commits», el orden de E-35); E-35.
- **Qué pasa y cómo se reproduce:** E-35 adelanta el formateo sólo si lo que
  corre el pre-commit del proyecto estaba en verde en el paso 2: en rojo, el
  pre-commit rechazaría el commit de formato. Entonces `adopt` sigue el orden
  de E-25, y cada commit de deuda formatea entero lo que toca, como en I-1.
  Visto al escribir E-35; no se ha dado en un piloto.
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
- I-1 · Un pre-commit propio con `prettier --write` metía formato en los
  commits de deuda — E-35: con un pre-commit propio que formatea, el orden de
  imports, el formateo y su SHA van antes de la adopción; en el clon del
  piloto React, con ese pre-commit simulado, los commits de deuda salieron sin
  formato ajeno. Lo del pre-commit del plugin tras rechazar el formateo pasa a
  I-5, y lo del lint en rojo, a I-6, 2026-12-18
