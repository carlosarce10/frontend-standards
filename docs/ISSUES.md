# Issues del plugin

Lo encontrado y no arreglado en el cambio en que apareció. Los IDs van con
`I-`, como en un proyecto: son de este repo, y ningún archivo que el plugin
lleva a un proyecto los cita. El formato es el de
`plugins/frontend-standards/rules/base/common/docs.md`.

## Abiertos

### 🟡 I-8 · E-33 y la recuperación de E-36 no se han visto en una sesión de `adopt`

- **Dónde:** `hooks/format.mjs` (E-33) y `skills/adopt/SKILL.md`, «Commits», el
  5 (E-36).
- **Qué pasa y cómo se reproduce:** la corrida de I-4 formateó antes de la
  adopción (E-35), así que no quedó archivo sin formato que el hook tuviera que
  saltar, y el pre-commit nunca rechazó ni cambió el commit de formato. Las dos
  cosas tienen sus pruebas y sus mediciones a mano en los clones. Se ven en un
  proyecto sin pre-commit que formatee y con formato pendiente (el piloto
  React), y en uno cuyo lint del pre-commit dé hallazgos en un archivo de la
  lista.
- **Qué se decidió:** nada todavía.

### 🟡 I-9 · `adopt` y `test-strategy` no avisan si la rama está atrás de su remoto

- **Dónde:** `skills/adopt/SKILL.md` y `skills/test-strategy/SKILL.md`, el
  primer paso de cada una.
- **Qué pasa y cómo se reproduce:** ninguna compara la rama con su remoto antes
  de empezar. El clon de I-4 salió de un `main` local 249 commits atrás del
  remoto del proyecto, y sin remoto nada lo notó: `adopt` trabajó sobre una foto
  de siete semanas, que ya no sirve para adoptar de verdad, y `test-strategy`
  dio por actual un CI cortado que el remoto ya había arreglado (sus otros dos
  hallazgos se sostienen en el `main` del remoto). Con remoto pasa lo mismo si
  nadie corre `git fetch`. Se reproduce clonando un repo local cuyo `main` está
  atrás de `origin/main`.
- **Qué se decidió:** nada todavía. Propuesta: en su primer paso, las dos corren
  `git fetch` si hay remoto y, si la rama base está atrás de la del remoto, lo
  dicen y preguntan antes de seguir; sin remoto, el informe dice que todo sale
  de la copia local. La rama base es la de integración del proyecto, que no
  siempre es `main`: en el piloto React es `dev`, y su `main` lleva un mes sin
  cambios.

### 🟡 I-13 · En un proyecto React que lintea con ESLint, ningún script corre el preset de oxlint

- **Dónde:** `skills/adopt/detect.mjs`, `resolveScripts`, y
  `skills/adopt/SKILL.md`, paso 8.
- **Qué pasa y cómo se reproduce:** con `"lint": "eslint ."` y
  `eslint.config.js`, `detect.mjs` copia el preset de oxlint
  (`.oxlintrc.json`), instala oxlint y oxlint-tsgolint, no propone `lint`
  porque el proyecto ya tiene uno que lintea y arma `verify` con ese
  `npm run lint`, que corre ESLint; `avisos` sale vacío. El hook de cierre
  corre oxlint con el preset sobre lo que se edita, pero `verify` y el CI no
  lo corren nunca. Por el código, al revés pasa lo mismo: un proyecto Vue que
  lintea con oxlint no correría el preset de ESLint.
- **Qué se decidió:** nada todavía. Hay que elegir entre proponer el paso a
  oxlint (y qué hacer con las reglas de ESLint que no tienen par) o dejar los
  dos linters, con un script para cada uno.

### 🟡 I-14 · El camino de un repo sin commits (E-40) no se ha visto en una sesión de `adopt`

- **Dónde:** `skills/adopt/SKILL.md`, el paso 1 y «Commits», «Si el repo no
  tiene commits».
- **Qué pasa y cómo se reproduce:** se probó a mano en una copia de la
  plantilla react-ts de create-vite 9.4.2: `detect.mjs` avisa, el commit base
  deja el árbol limpio, la rama corta sale de él y la recuperación del commit 5
  funciona. No se ha corrido `adopt` entera sobre un repo recién creado, ni se
  ha pagado por ese camino la deuda de la plantilla (un error y un aviso de
  oxlint, 48 hallazgos de Stylelint), ni se ha visto reemplazar la
  configuración del linter que dejó el generador.
- **Qué se decidió:** nada todavía.

## Resueltos

- I-12 · `adopt` no tenía camino para un repo sin commits — E-40: antes de la
  adopción, un commit con lo que dejó el generador, y desde ahí el orden de
  siempre. No se hizo lo propuesto (la adopción entera en un commit): la
  plantilla de Vite ya trae deuda con los presets, y E-25 no deja pagarla en
  el commit de la adopción. Lo de los commits vacíos no era un hueco: el 2, el
  3, el 5 y el del SHA ya dependían de que hubiera algo que hacer. Lo no visto
  pasa a I-14, 2026-12-22
- I-11 · El preset de Stylelint dejaba encendida
  `custom-property-empty-line-before` — apagada con las demás reglas de líneas
  en blanco; una prueba falla si queda encendida otra que Prettier no resuelva,
  2026-12-22
- I-10 · `detect.mjs` daba por buena una comprobación que ya existía, aunque
  corriera con menos opciones — E-39: `proyecto.opcionesQueFaltan` y su aviso,
  y `adopt` propone añadirlas (paso 8). Lo de un proyecto React con ESLint pasa
  a I-13, 2026-12-22
- I-4 · `adopt` no se había vuelto a correr entera desde E-29 — corrida
  completa de 0.2.3 en un clon del piloto Vue, sin asesor: 16.03 USD en 5
  turnos. Hizo los tres commits de formato antes de la adopción (E-35), pasó
  los linters del pre-commit sin `--fix` antes del formato y comprobó el árbol
  en cada commit (E-36), convirtió en la lista de pendientes el bloque que el
  proyecto ya tenía en `.prettierignore` (29 archivos, contados en
  `TECH-DEBT.md`), comparó las reglas antes y después de unir ESLint y
  Stylelint (E-30), dejó `bemit` como contador (E-31), puso las citas después
  de la deuda (E-29) y propuso `blame.ignoreRevsFile` tras el SHA (E-34). Lo
  verde siguió verde. Sin interacción, Claude Code no le dejó escribir en
  `.claude/` ni hacer commits (el `ask` de la plantilla): dejó cada paso en un
  script para la persona. Lo no visto pasa a I-8, 2026-12-21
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
