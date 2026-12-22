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

### 🟡 I-10 · `detect.mjs` da por buena una comprobación que ya existe, aunque corra con menos opciones

- **Dónde:** `skills/adopt/detect.mjs`, `resolveScripts`, y
  `skills/adopt/SKILL.md`, paso 8 (los scripts).
- **Qué pasa y cómo se reproduce:** un script del paquete no se propone si el
  proyecto ya tiene otro con ese nombre o que corre la misma herramienta, y no
  se miran sus opciones. create-vite 9.4.2 (plantilla `react-ts`) trae
  `"lint": "oxlint"`: con ese `package.json`, `detect.mjs` no propone `lint`,
  arma `verify` con `npm run lint` y deja `avisos` vacío. Así se pierden
  `--type-aware` y `--deny-warnings` sin que nada lo diga: ni en `verify` ni en
  el CI corren las reglas del preset que piden tipos, y un aviso no falla. El
  paso 10 no lo ve, porque con menos reglas el `lint` sale en verde. El hook de
  cierre (`hooks/verify.mjs`) sí pasa las dos opciones: bloquea en la sesión lo
  que `verify` deja pasar. Por el código, lo mismo pasa con un `lint:styles` o
  un ESLint sin `--max-warnings 0`.
- **Qué se decidió:** nada todavía; en el proyecto donde salió se arregló a
  mano. Propuesta: `detect.mjs` busca en el script del proyecto las opciones
  que el paso 12 ya pide a los hooks propios (E-28): oxlint con `--type-aware`
  y `--deny-warnings`, ESLint y Stylelint con `--max-warnings 0`. Si falta
  alguna, lo dice en `avisos` y `adopt` propone añadirla, con confirmación.

### 🟡 I-11 · El preset de Stylelint deja encendida `custom-property-empty-line-before`

- **Dónde:** `presets/stylelint.config.js`, el bloque «Apagadas: cosmética que
  no dice nada de diseño».
- **Qué pasa y cómo se reproduce:** el bloque apaga las reglas de líneas en
  blanco de stylelint-config-standard y de la de SCSS, porque el formato es
  cosa de Prettier, pero se deja ésta, que viene de stylelint-config-standard.
  Con Stylelint 18.2, una hoja que Prettier da por buena falla dos veces:
  «Expected no empty line before custom property» en la línea en blanco que
  separa dos grupos de tokens en `:root`, y «Expected empty line before custom
  property» en una propiedad propia que sigue a una declaración. El
  `stylelint --fix` del pre-commit borra la línea que separa los grupos. En la
  configuración resuelta no queda encendida ninguna otra regla de líneas en
  blanco que pueda saltar (`scss/at-else-empty-line-before` no salta, porque
  Prettier deja `} @else {` en una línea).
- **Qué se decidió:** nada todavía. Propuesta: apagarla con las demás, más una
  prueba que falle si queda encendida otra `*-empty-line-before` que no sea
  `scss/at-else-empty-line-before`. Un proyecto que ya copió el preset no
  recibe el cambio: desde que se copia, el preset es del proyecto.

### 🟡 I-12 · `adopt` no tiene camino para un repo sin commits

- **Dónde:** `skills/adopt/SKILL.md`, el paso 1 y «Commits».
- **Qué pasa y cómo se reproduce:** la descripción de la skill promete «un
  repo, nuevo o existente» y «preparar un repo nuevo», pero sus pasos dan por
  hecho que el repo tiene historia y deuda. Se reproduce con `git init` en un
  proyecto recién creado con create-vite:
  - Sin `HEAD`, todo el proyecto está sin seguimiento y el árbol nunca sale
    limpio (paso 1). `git switch -c` no saca la rama corta de ninguna base: le
    cambia el nombre a la rama sin commits, y `main` desaparece. La
    recuperación del commit 5 (`git restore --source=HEAD`,
    `git reset --soft HEAD~1`, `git diff --quiet <árbol> HEAD`) sale con 128.
  - Sin deuda, los commits 2, 3 y 5 y el del SHA quedan vacíos,
    `.git-blame-ignore-revs` no tiene nada que ignorar y el pre-commit no tiene
    por qué esperar al final. Y el commit 1 («ni código fuente») no dice dónde
    va el código que dejó el generador.
  - Los hooks sí aguantan: sin `HEAD`, el de formato trata cada archivo como
    nuevo.
- **Qué se decidió:** nada todavía. Propuesta: `detect.mjs` dice si el repo no
  tiene commits, y entonces `adopt` hace dos commits en la rama principal, sin
  rama corta: el proyecto tal como lo dejó el generador, para que la adopción
  se revise como diferencia, y la adopción entera, con el pre-commit y el
  formato, sin `.git-blame-ignore-revs`.

## Resueltos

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
