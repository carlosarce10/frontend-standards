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

### 🟡 I-9 · `test-strategy` no avisa si la rama está atrás de su remoto, ni `adopt` sin remoto

- **Dónde:** `skills/adopt/SKILL.md` y `skills/test-strategy/SKILL.md`, el
  primer paso de cada una.
- **Qué pasa y cómo se reproduce:** hasta la 0.2.8, ninguna comparaba la rama
  con su remoto antes de empezar. El clon de I-4 salió de un `main` local 249
  commits atrás del remoto del proyecto, y sin remoto nada lo notó: `adopt`
  trabajó sobre una foto de siete semanas, que ya no sirve para adoptar de
  verdad, y `test-strategy` dio por actual un CI cortado que el remoto ya había
  arreglado (sus otros dos hallazgos se sostienen en el `main` del remoto). Con
  remoto pasa lo mismo si nadie corre `git fetch`. Se reproduce clonando un repo
  local cuyo `main` está atrás de `origin/main`.
- **Qué se decidió:** en 0.2.8 (E-43), `adopt` corre `git fetch` en su paso 1 y
  saca la rama corta de la de integración al día con su remoto; falta
  `test-strategy`, y que las dos digan en el informe, sin remoto, que todo sale
  de la copia local. Propuesta: en su primer paso, `test-strategy` corre
  `git fetch` si hay remoto y, si la rama base está atrás de la del remoto, lo
  dice y pregunta antes de seguir. La rama base es la de integración del
  proyecto, que no siempre es `main`: en el piloto React es `dev`, y su `main`
  lleva un mes sin cambios.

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

### 🟡 I-15 · Un proyecto Vue que lintea con oxlint no tiene camino

- **Dónde:** `skills/adopt/SKILL.md`, paso 8, «Primero, qué linter».
- **Qué pasa y cómo se reproduce:** `detect.mjs` lo avisa (`linterAjeno` sin
  `puente`), pero no se ha medido qué hacer. El preset de Vue depende de
  eslint-plugin-vue, que revisa las plantillas: ahí manda ESLint, y el oxlint
  del proyecto podría quedarse como paso rápido aparte, con el puente en
  ESLint para que no repitan. No hay ningún proyecto así a mano.
- **Qué se decidió:** nada todavía.

### 🟡 I-16 · El paso a oxlint de E-41 no se ha visto en una sesión de `adopt`

- **Dónde:** `skills/adopt/SKILL.md`, paso 8, y
  `skills/adopt/eslint-coverage.mjs`.
- **Qué pasa y cómo se reproduce:** se midió a mano en una copia con la
  configuración de ESLint de la plantilla `react-ts` de create-vite 9.0.0: el
  script, el ciclo de encender las reglas con par en `.oxlintrc.json` y la
  configuración del proyecto con el puente al final funcionan, y quedaron las
  4 sin par. No se ha corrido `adopt` entera sobre un proyecto React con
  ESLint, ni se ha visto un ESLint reducido en `verify`, en el pre-commit y
  en el hook de cierre a la vez, ni un proyecto que decide quedarse con
  ESLint. Tampoco se ha probado con un `eslint.config.ts`. Y si un script de
  lint corre oxlint y el proyecto tiene además un `eslint.config.*` sin
  script, no hay `linterAjeno`: el hook de cierre corre los dos y `verify`
  sólo oxlint.
- **Qué se decidió:** nada todavía.

### 🟡 I-17 · Un cambio de preset o de plantilla no llega a un proyecto que ya lo copió

- **Dónde:** `skills/sync-rules/`, los presets (`stacks/<stack>/` y
  `presets/`) y las plantillas (`templates/`).
- **Qué pasa y cómo se reproduce:** `sync-rules` sólo trae las rules; el
  preset que `adopt` copió (`.oxlintrc.json`, `stylelint.config.js`) se
  queda como estaba. Ni la línea de Stylelint de la 0.2.5 ni las 16 reglas de
  la 0.2.7 (E-42) llegan solas: un proyecto React personal que copió los
  presets de la 0.2.4 no tiene ninguna de las dos. Hoy el único camino es
  volver a correr `adopt`, que compara su configuración con el preset y
  propone lo que falta (paso 8).

  Con las plantillas pasa lo mismo, y ahí `adopt` tampoco sirve: no toca un
  `AGENTS.md` ni un registro que ya existe. En la 0.3.0, el primer proyecto que
  la trajo quedó en verde, con sus rules al día, y con el `AGENTS.md` y el
  `TESTING.md` de antes (E-47 y E-48): nada lo avisó, y hubo que cambiarlos a
  mano.

- **Qué se decidió:** nada todavía. Propuesta: que cada entrada del `CHANGELOG`
  diga, en una lista «A mano», qué preset o plantilla cambió, y que
  `sync-rules` enseñe las de las versiones que salta y pregunte por cada una.

### 🟡 I-20 · `verify` lleva el E2E aunque sólo pase en el CI

- **Dónde:** `stacks/<stack>/package-scripts.json` (`verify`),
  `stacks/<stack>/CLAUDE.stack.md` y `skills/adopt/SKILL.md` (paso 8).
- **Qué pasa y cómo se reproduce:** con Playwright, `detect.mjs` pone
  `test:e2e` en `verify`, y la sección del stack dice que `verify` es lo mismo
  que el CI. Un proyecto cuyo CI corre el E2E en un contenedor, y en el que
  una prueba falla siempre fuera de él (el foco en WebKit, en macOS), no puede
  tener `verify` en verde en su máquina, y E-25 no deja integrar con un paso
  de `verify` en rojo. No hay forma de decir que un paso sólo corre en el CI.
  Salió en la primera adopción en un proyecto real.
- **Qué se decidió:** nada todavía. Opciones: que el paso 2 vea si el E2E pasa
  en local y, si no, `verify` lo deje al CI y `CLAUDE.md` lo diga; o un
  `verify` local y otro del CI.

### 🟡 I-21 · `comprobaciones.lint` apaga los tres linters a la vez

- **Dónde:** `hooks/verify.mjs` y E-28.
- **Qué pasa y cómo se reproduce:** `lint` enciende o apaga juntos oxlint,
  ESLint y Stylelint. Un proyecto con un hook de cierre propio que ya corre
  Stylelint no puede apagar sólo el del plugin: o pierde oxlint, o el mismo
  hallazgo de Stylelint sale dos veces al cerrar. E-28 pide apagar una pieza
  del plugin sólo si el hook propio corre lo mismo, y aquí corre una parte (y
  sin `--max-warnings 0`). Salió en la primera adopción en un proyecto real.
- **Qué se decidió:** nada todavía. Opciones: una clave por linter (`estilos`
  aparte de `lint`), o que `adopt` proponga quitar Stylelint del hook propio y
  dejarlo al del plugin.

### 🟡 I-22 · Las reglas de tokens del preset de Stylelint marcan lo que no es deuda

- **Dónde:** `presets/stylelint.config.js`
  (`declaration-property-value-allowed-list`, `property-disallowed-list` y
  los `overrides`).
- **Qué pasa y cómo se reproduce:** salió en la primera adopción en un
  proyecto real, y con el preset se reproducen los tres:
  - `html { font-size: 100%; }`: da lo mismo que `inherit`, que sí vale.
  - `box-shadow: var(--ring-focus)`: `CONFIG` admite un prefijo por
    propiedad, y un proyecto con dos familias de tokens (sombras y anillos de
    foco) tiene que tocar la regla, no `CONFIG`.
  - `box-shadow: $shadow` en un mixin de `tools/`: el override de `tools/` no
    exime estas reglas, y el valor de verdad llega como argumento, donde
    Stylelint no lo revisa.

  Las formas decorativas (`border-radius: 40% 60% 55% 45%`) van con excepción
  y motivo, como está pensado.

- **Qué se decidió:** la familia con token en un componente, que era el
  cuarto, en 0.2.10 (E-45). Lo demás, nada todavía. El `100%` parece un falso
  positivo; los prefijos podrían ser listas en `CONFIG`; el argumento de un
  mixin es decisión de diseño.

### 🟡 I-23 · `adopt` sube `enabledPlugins` a un repo compartido sin preguntar por el equipo

- **Dónde:** `skills/adopt/SKILL.md` (paso 4) y `README.md` («Instalar»).
- **Qué pasa y cómo se reproduce:** si el marketplace está en GitHub, el paso
  4 escribe `extraKnownMarketplaces` y `enabledPlugins` en el
  `.claude/settings.json` del repo. En un repo con más personas, al
  integrarlo, a cada una le pide instalar el plugin cuando abre Claude Code en
  él, y el `CLAUDE.md` del proyecto puede pedir el acuerdo del equipo para
  cambiar `.claude/` o la configuración de lint. `adopt` no mira si hay más
  autores ni lee esa condición. Salió en la primera adopción en un proyecto
  real.
- **Qué se decidió:** nada todavía. Opciones: que el paso 1 cuente los
  autores (`git shortlog -sn`) y, con más de uno, pregunte si el equipo está
  de acuerdo, con `--scope local` y sin `enabledPlugins` hasta entonces.

### 🟡 I-24 · El camino de squash (E-43) no se ha visto en una sesión de `adopt`, y sólo conoce GitHub

- **Dónde:** `skills/adopt/SKILL.md` («Si la integración reescribe los SHA»)
  y `skills/adopt/detect.mjs` (`integration`).
- **Qué pasa y cómo se reproduce:** E-43 se probó con `detect.mjs` sobre la
  historia de dos proyectos reales y con un squash y un rebase hechos a mano en
  un repo de prueba; no se ha corrido `adopt` en dos vueltas, con los dos PR.
  `detect.mjs` reconoce un PR aplastado por el `(#n)` que GitHub pone al final
  del asunto: en otro host, un squash cuenta como directo, y si los directos
  pasan de la mitad no hay aviso, así que sólo la confirmación del paso 2 lo
  corrige. `gh pr view` también es de GitHub. Que, con rebase, `mergeCommit` dé
  el último commit del PR, el de formato, no se ha visto en un PR real, y
  `--is-ancestor` no lo distingue de los otros del PR.
- **Qué se decidió:** nada todavía. Propuesta: verlo al terminar la primera
  adopción real, cuyo PR de formato ya entró con squash; reconocer los asuntos
  de squash de otro host cuando haya un proyecto ahí.

### 🟡 I-25 · Un registro de decisiones que ya existe (E-44) no se ha visto en una sesión de `adopt`

- **Dónde:** `skills/adopt/SKILL.md`, el paso 7.
- **Qué pasa y cómo se reproduce:** E-44 cambió el texto de las rules, de
  `adopt`, de `sync-rules` y de las plantillas, y una prueba lo fija; no se
  ha corrido `adopt` sobre un proyecto con un ADR por decisión. La búsqueda
  del paso 7 es una pista para mirar y preguntar, no un detector:
  `git ls-files` con `adr` en la ruta también encuentra nombres que no son
  de ADR (`cuadro`, `padre`).
- **Qué se decidió:** nada todavía.

### 🟡 I-26 · La detección de uso (E-47) no se ha visto en una sesión de `adopt`

- **Dónde:** `skills/adopt/usage.mjs` y `skills/adopt/SKILL.md`, pasos 6 y 9.
- **Qué pasa y cómo se reproduce:** `detect.mjs` se probó sobre cinco proyectos
  reales y con casos de prueba, pero no se ha corrido `adopt` entera: falta ver
  que resuelva los bloques `{{si}}` de `AGENTS.md`, que pregunte por el backend y
  que `CLAUDE.md` diga qué conjuntos faltan. Un campo de una librería que no
  está en la lista de `usage.mjs` no cuenta como formulario.
- **Qué se decidió:** nada todavía.

## Resueltos

- I-19 · El registro de decisiones estaba fijo en `docs/DECISIONS.md` — E-44:
  las rules, las skills y las plantillas hablan del registro de decisiones, que
  nombra el `CLAUDE.md` del proyecto (un ADR por decisión o `DECISIONS.md`), y
  `adopt` deja como está un registro que ya existe, 2026-12-22
- I-18 · Integrar con squash perdía el commit de formato y su SHA — E-43: con
  squash o con rebase, la adopción va en dos PR (el formateo primero) y el SHA
  se lee de la rama de integración después de integrar; `detect.mjs` cuenta
  cómo se integra en la rama y avisa de los SHA de `.git-blame-ignore-revs`
  que no están en ella, 2026-12-22
- I-13 · En un proyecto React que lintea con ESLint, ningún script corría el
  preset de oxlint — E-41: `detect.mjs` lo avisa con `linterAjeno` y `adopt`
  propone pasar a oxlint, midiendo con `eslint-coverage.mjs` lo que el preset
  no cubre; ESLint sólo queda para lo que no tiene par. Lo de Vue pasa a I-15,
  y lo no visto, a I-16, 2026-12-22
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
