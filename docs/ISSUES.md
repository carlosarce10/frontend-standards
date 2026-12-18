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
  formatear y un pre-commit así no se ha medido. El hook del plugin ya no lo
  hace (E-33); el pre-commit es del proyecto. Pasa igual con el pre-commit que
  propone el plugin (`lint-staged` de `stacks/*/package-scripts.json`) si la
  persona rechaza el commit de formato: desde entonces formatea entero cada
  archivo que entra en un commit.
- **Qué se decidió:** nada todavía. Formatear antes de la deuda lo impide E-25.

### 🟡 I-2 · Los `allow` que escribe `adopt` no se han visto conceder nada

- **Dónde:** `skills/adopt/detect.mjs` (`permisos`) y `templates/settings.json`.
- **Qué pasa y cómo se reproduce:** Claude Code ignora los `permissions.allow`
  del `settings.json` de un proyecto mientras su carpeta no sea de confianza,
  y avisa por la salida de error («Ignoring N permissions.allow entries… this
  workspace has not been trusted»). Los `deny` sí se aplican. Los dos pilotos
  corrieron con `claude -p` en clones nuevos, con `--allowedTools` en el
  lanzador: sólo se vieron actuar los `deny`.
- **Qué se decidió:** falta repetir la prueba de permisos en una carpeta de
  confianza.

### 🟡 I-3 · `adopt` no dice cómo lee el git local `.git-blame-ignore-revs`

- **Dónde:** `skills/adopt/SKILL.md` («Commits», el formateo) y la sección Git
  de `templates/CLAUDE.md`.
- **Qué pasa y cómo se reproduce:** GitHub lee ese archivo solo, pero
  `git blame` en local sigue dando el commit de formato hasta que alguien
  corre `git config blame.ignoreRevsFile .git-blame-ignore-revs`. Ni la skill
  ni la plantilla lo dicen.
- **Qué se decidió:** nada todavía.

### 🟡 I-4 · `adopt` no se ha vuelto a correr entera desde E-29

- **Dónde:** `skills/adopt/SKILL.md`; E-29 a E-33.
- **Qué pasa y cómo se reproduce:** el orden nuevo de commits, la comparación
  de reglas, el contador de `bemit` y el hook de E-33 tienen sus pruebas, y los
  commits se repitieron a mano en los clones de los pilotos. Ninguna sesión ha
  seguido la skill completa con esos cambios.
- **Qué se decidió:** nada todavía. Pide una adopción entera en un clon.

## Resueltos

Ninguno.
