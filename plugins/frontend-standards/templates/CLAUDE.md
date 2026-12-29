# {{Nombre del proyecto}}

{{Qué es, para quién y dónde se usa, en una o dos frases. Quién lo usa y en qué
condiciones está en `PRODUCT.md`; cómo se ve, en `DESIGN.md`.}} **Nombres:**
{{el nombre visible sale de la configuración del entorno, nunca escrito a mano}}.

## Stack

{{stack: Stack}}

## Comandos

{{stack: Comandos}}

Formatea sólo lo que tocaste, `npx prettier --write <archivo>…`, y sólo si el
archivo ya estaba formateado antes de tu cambio: el formato de lo demás va en
un commit aparte.

### Antes de dar por terminado un cambio

1. `npm run verify` en verde. Es lo mismo que el CI.
2. Ningún contador de `docs/TECH-DEBT.md` sube. Los techos del CI nunca se suben
   para que algo pase.
3. La pantalla, mirada en un navegador en los dos temas y al ancho más angosto
   de `PRODUCT.md` (skill `/frontend-standards:review-screen`). jsdom no tiene
   `<canvas>`: las gráficas se verifican en un navegador real.
4. Un bug arreglado lleva una prueba que falla sin el arreglo, comprobado
   quitando el arreglo.

## Estructura

{{stack: Estructura}}

## Convenciones

- **Comentarios:** explican el porqué en una o dos líneas. El razonamiento
  largo va al registro de decisiones y el código cita su ID.
- **Documentación** (`docs/`, índice en `docs/README.md`): las decisiones van a
  {{`DECISIONS.md`, una entrada `D-<n>` por decisión, o la carpeta de ADR del
  proyecto}}, la deuda a `TECH-DEBT.md` con los números de sus comandos, y
  lo que encuentres y no arregles a `ISSUES.md`, en el mismo cambio. El formato
  está en `.claude/rules/docs.md`.
- **Textos de UI:** español, de tú y sin i18n. Fechas, importes y números, con
  los formateadores del proyecto, nunca en ISO.
- **Nombres:** identificadores, archivos, carpetas y commits en inglés; el
  contenido, en español.
{{stack: Convenciones}}
- **Excepciones de lint:** siempre con su motivo,
  `// eslint-disable-next-line <regla> -- <motivo>` (oxlint lee la misma forma).
- **Reglas nuevas:** una regla, práctica o paso nuevo se añade donde dice «Dónde
  vive cada instrucción», en el mismo cambio.
- **Agentes externos** (Codex y similares) leen `AGENTS.md`: este archivo entero
  y, antes de editar uno, cada rule cuyo `paths` coincida. Si cambia una regla
  que lo afecta, se revisa `AGENTS.md` en el mismo cambio.

## Git

**No commitear sin confirmación explícita**: deja los cambios en el working
tree, enumera lo que cambió y pregunta (`.claude/settings.json` lo pide para
`git commit`, `push` y `merge`, y niega `--no-verify` y `push --force`).

- Confirmar es que la persona lo diga en ese momento y sobre esos cambios; no lo
  es un «sigue», un «está bien», el CI en verde ni un permiso anterior. Lo mismo
  vale para lo que sale de tu máquina o no se deshace solo: push, ramas
  remotas, PR, borrar archivos que no creaste.
- **Trunk-based:** una rama corta desde `main` por cambio (`feat/`, `fix/`) y
  commits separados por tema. El pre-commit ({{husky y lint-staged, o
  lefthook: el que use el proyecto}}) formatea y lintea lo que entra; si falla,
  se arregla la causa. Un commit que sólo reformatea va solo, y su SHA entra en
  `.git-blame-ignore-revs` en el commit siguiente. Si se integra por PR con
  squash o con rebase, ese commit va en su propio PR, y su SHA, en el
  siguiente, leído de la rama principal después de integrar: el de la rama
  corta no está en ella, y `git blame` no avisa. GitHub lee ese archivo
  solo; para que `git blame` lo lea en tu clon, una vez y sólo si el archivo
  existe (sin él, `git blame` falla):
  `git config blame.ignoreRevsFile .git-blame-ignore-revs`.
- **Integrar sin sorpresas:** `git merge --no-ff --no-commit <rama>` sobre `main`
  al día, con su entrada en `docs/CHANGELOG.md`; se verifica y se cierra con
  `merge: <qué>`. El paso a paso está en la skill `/frontend-standards:ship`.
- Conventional Commits, **sólo el asunto** (`type(scope): description`), sin
  cuerpo salvo que se pida y **sin líneas de atribución** (`attribution` vacío
  en `.claude/settings.json`).

## Dónde vive cada instrucción

| Si la instrucción…                       | Va en                                                                                          |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Aplica a todo el repo                    | Este archivo                                                                                   |
| Aplica a un tipo de archivo o carpeta    | `.claude/rules/<tema>.md`, con `paths`; si la rule viene de `frontend-standards`, en el plugin |
| Es un procedimiento con pasos            | Una skill                                                                                      |
| No debe depender del criterio del modelo | Un permiso en `.claude/settings.json`, o una regla del linter o de Stylelint                   |
| Ya la verifica una herramienta           | Una línea que nombra la herramienta                                                            |
| Es sólo tuya                             | `CLAUDE.local.md` o `~/.claude/`                                                               |

Rules de `.claude/rules/` (conjuntos en `.claude/standard.json`): {{las que
trajo `sync-rules`, por tema: diseño, código, pruebas y `docs`}} · propias del
proyecto (`project`): {{`skin` y las que tenga}}. {{Sin rules todavía, porque el
código no los tiene: formularios, datos del servidor. Antes de escribir el
primero, corre `/frontend-standards:sync-rules` y añade su conjunto.}}

**Si una rule propia contradice una de `frontend-standards`, manda la propia.**
En pruebas, sobre las dos manda `docs/TESTING.md`.
Cada diferencia tiene su entrada en el registro de decisiones, que nombra las
dos rules. Lo que valga también para otros proyectos se cambia en el plugin.
