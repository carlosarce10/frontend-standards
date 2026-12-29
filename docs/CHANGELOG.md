# Cambios

Una entrada por versión del plugin, la más reciente arriba.

## 2026-12-29 · 0.3.0 · Las rules que el proyecto necesita, y no las demás

- Las rules de formularios (`forms`) y de datos en React (`react-data`) son
  conjuntos aparte: `detect.mjs` lee el código y los da sólo si se usan. Del
  backend dice si está, si no o si hay que preguntar (E-47).
- `AGENTS.md` se adapta al proyecto: lo de Windows, el backend y la red simulada
  va sólo si aplica.
- `pages`, `cards`, `forms`, `react-data` y `motion` ya no cargan en cualquier
  componente (E-49).
- En React, oxlint rechaza que `api` importe una funcionalidad y que `lib` use
  React (E-46). Un proyecto que ya copió el preset lo trae a mano.
- El diagnóstico de las pruebas pasa a `docs/TESTING-DIAGNOSIS.md` (E-48).
- `adopt` comprueba que llegaron todas las rules de los conjuntos y lo dice en
  el reporte. **Al sincronizar**, `forms.md` y `react-data.md` salen como
  sobrantes: añade `forms` y `react-data` a `reglas` si el proyecto los usa.

## 2026-12-22 · 0.2.10 · Las familias de letra, por su token

- Un componente que no hereda su familia la toma en sus propios estilos, por
  su token: `font-family: var(--font-display)`. La hoja de tipografía sólo se
  las da a las etiquetas, y ya no lleva clases de componentes (E-45).
- Stylelint rechaza, fuera de esa hoja, una familia por su nombre, un token de
  tamaño como familia y el atajo `font`. `CONFIG.fontFamily` da el prefijo de
  los tokens de familia (`--font-`).
- `skin` escribe las familias como tokens por su rol (`--font-display`,
  `--font-body`).

## 2026-12-22 · 0.2.9 · El registro de decisiones, el del proyecto

- Las rules, `adopt`, `sync-rules` y las plantillas hablan del registro de
  decisiones que nombra el `CLAUDE.md` del proyecto: un ADR por decisión en su
  carpeta, o `DECISIONS.md`, que es el que vale si no nombra ninguno (E-44).
- `adopt` deja como está un registro que ya existe: no crea `DECISIONS.md` y
  anota la adopción como una entrada nueva de ese registro.
- Toda entrada nueva lleva la fecha, lo decidido, el porqué y lo descartado, en
  cualquier formato, y un ADR se cita por su número («ADR 0007»).

## 2026-12-22 · 0.2.8 · La adopción en un repo que integra con squash

- `adopt` averigua la rama de integración y confirma cómo se integra en ella:
  `detect.mjs --rama` cuenta en su historia los merges, los PR aplastados y los
  commits directos (E-43).
- Con squash o con rebase, la adopción va en dos PR: primero el orden de
  imports y el formateo, y después todo lo demás, con el SHA del primero leído
  de la rama de integración. `detect.mjs` avisa de los SHA de
  `.git-blame-ignore-revs` que no están en ella: `git blame` los salta sin
  avisar.
- `ship` y la plantilla de `CLAUDE.md` dicen qué cambia con squash: el título
  del PR es el asunto del commit, y un commit que sólo reformatea va en su
  propio PR.

## 2026-12-22 · 0.2.7 · Las recomendadas de ESLint, en el preset de oxlint

- El preset de React enciende 16 reglas que recomiendan @eslint/js,
  typescript-eslint y react-hooks y que oxlint deja fuera de `correctness`:
  `prefer-const`, `no-var`, `no-empty`, `typescript/ban-ts-comment`,
  `react/unsupported-syntax` y otras once (E-42). Un proyecto que pasa de
  ESLint a oxlint (E-41) ya no tiene que encenderlas a mano.

## 2026-12-22 · 0.2.6 · De ESLint a oxlint en un proyecto React

- `detect.mjs` da en `proyecto.linterAjeno` un lint que no corre el linter del
  stack (o, sin script de lint, la configuración de otro linter), con el
  comando del stack y, de ESLint a oxlint, el puente (eslint-plugin-oxlint en
  la versión de oxlint), y lo avisa (E-41).
- `adopt` decide el linter antes que nada del lint: propone pasar a oxlint, y
  `eslint-coverage.mjs` dice qué reglas del ESLint del proyecto cubre el
  preset, cuáles tienen par en oxlint y cuáles no. Las que tienen par se
  encienden en `.oxlintrc.json`; ESLint sólo queda, con el puente al final de
  su configuración, para lo que no tiene par y la persona quiere conservar.
  Sólo lee la configuración de ESLint 9, y un error de ESLint sale con 2 y su
  mensaje.

## 2026-12-22 · 0.2.5 · Los scripts de lint con sus opciones y los repos sin commits

- `detect.mjs` da en `proyecto.opcionesQueFaltan` las opciones del hook de
  cierre que le faltan a un script de lint o de estilos que ya existe (oxlint
  sin `--type-aware` o sin `--deny-warnings`, ESLint o Stylelint sin
  `--max-warnings 0`) y lo avisa; `adopt` propone añadirlas (E-39).
- Un repo sin commits empieza con un commit de lo que dejó el generador:
  `detect.mjs` lo dice en `proyecto.git`, y desde ese commit la adopción sigue
  su orden de siempre. La configuración del linter que dejó el generador se
  reemplaza por el preset (E-40).
- El preset de Stylelint apaga `custom-property-empty-line-before`, como las
  demás reglas de líneas en blanco. Un proyecto que ya lo copió lo cambia a
  mano: desde que se copia, el preset es suyo.

## 2026-12-21 · 0.2.4 · La estrategia de pruebas

- `docs/TESTING.md` llega con los registros: el contexto, un diagnóstico de 16
  preguntas marcadas por quién las responde, las decisiones de capas, pipeline
  y umbrales que aprueba una persona, y las reglas de cada prueba (E-37).
- `/frontend-standards:test-strategy` lo llena: propone el contexto con lo que
  dice el repo, responde con evidencia lo que le toca a la IA, convierte en
  preguntas concretas lo que le toca a la persona y no toca las decisiones.
  `adopt` la propone al final, sin correrla.
- En pruebas manda `docs/TESTING.md` sobre cualquier rule: lo dicen
  `common/tests.md`, la plantilla de `CLAUDE.md` y el propio archivo. La rule
  de Vue simula la red con MSW, sin simular los módulos propios (E-38).

## 2026-12-18 · 0.2.3 · La lista de pendientes de formato

- Lo que la adopción no formatea va a un bloque `# Sin formatear todavía` al
  final de `.prettierignore`, y su número a `TECH-DEBT.md`: los archivos de
  quien no quiere el commit de formato y los que el pre-commit del proyecto no
  dejaría pasar. `format:check` queda en verde y ni el pre-commit ni el hook
  formatean esos archivos (E-36).
- Antes del commit de formato, si ya hay un pre-commit que lintea, `adopt`
  corre sus linters sin `--fix` sobre la lista y aparta los archivos con
  hallazgos; después comprueba que el pre-commit no cambió nada. Con el lint en
  rojo ya no se vuelve al orden de E-25.

## 2026-12-18 · 0.2.2 · Formatear antes de adoptar si el pre-commit ya formatea

- `detect.mjs` dice si el pre-commit del proyecto ya formatea con Prettier
  (`proyecto.preCommitFormatea`): lo lee del hook de husky o de lefthook, de
  los scripts que llama y de la configuración de lint-staged. Cuando leyendo
  texto no se sabe (un lint-staged en JS, lefthook sin configuración que se
  encuentre) da `null` y avisa.
- Con ese pre-commit, el lint en verde y formato pendiente, `adopt` hace el
  orden de imports, el formateo y el commit de su SHA antes de la adopción,
  mientras el pre-commit aún corre las reglas de antes. Así los commits de
  deuda ya no llevan formato ajeno (E-35).

## 2026-12-18 · 0.2.1 · `git blame` en local

- Tras el commit que crea `.git-blame-ignore-revs`, `adopt` propone
  `git config blame.ignoreRevsFile .git-blame-ignore-revs` en el clon, y la
  sección Git de la plantilla de `CLAUDE.md` lo pide a cada clon, sólo si el
  archivo existe: sin él, `git blame` falla (E-34). Un `CLAUDE.md` que ya
  existía gana esa frase en el mismo commit.

## 2026-12-17 · 0.2.0 · Núcleo y stacks, BEMIT y React

- El plugin pasa a llamarse `frontend-standards` (E-14): skills
  `/frontend-standards:<skill>`, cabecera de rules `viene de frontend-standards`
  e instalación con `frontend-standards@frontend-standards`.
- El `.claude/standard.json` de un proyecto lleva
  `"estandar": "frontend-standards"`. Sin esa marca, los hooks no actúan y
  `sync-rules` se niega, así que un repo de otro estándar con el mismo archivo
  queda fuera. El README instala el plugin por proyecto (E-15).
- Un núcleo sin framework y un paquete por stack en `stacks/` (E-16): `vue`
  trae el preset de ESLint, sus scripts y sus secciones de `CLAUDE.md`;
  `react`, sus scripts y sus secciones. `adopt` corre `detect.mjs` para saber
  el stack, los conjuntos y lo que el proyecto ya tiene (linters, gestor de
  hooks de git y los nombres de sus scripts), y la plantilla de `CLAUDE.md`
  deja huecos que llena el paquete.
- Las rules del núcleo ya no nombran nada de un stack, y una prueba lo
  comprueba con el vocabulario de cada `stack.json`. `typescript.md` vale
  también para `tsx` y lo de `<script setup>` pasa a `vue/components.md`. La
  tabla de componentes de la casa sale de `vue/components.md` a `ux/kit.md`
  (22 rules, `ux` con 12), y el corte de textos largos, a `ux/type.md`. Los
  `paths` de `e2e.md` cubren una carpeta `e2e/` en cualquier sitio. La skill
  `skin` y las plantillas de la piel, de `DESIGN.md` y de `TECH-DEBT.md` dejan
  de suponer Vuetify y ESLint.
- El preset de Stylelint gana dos interruptores en `CONFIG`: `vue` (extiende la
  config de Vue y admite `:deep()` y `:slotted()`) y `themeTriplets`
  (`rgb()`/`rgba()` con comas y el alfa en número, para tripletes de tema como
  los de Vuetify). Apagados, el preset no pide nada de Vue y vale la notación
  moderna de color. `detect.mjs` los da según el stack.
- El hook de cierre corre oxlint en los proyectos que lo configuran (con
  `--type-aware` si tienen `oxlint-tsgolint`), y todas sus comprobaciones
  comparten un plazo que cabe en el `timeout` del hook: lo que no cabe no
  bloquea y se avisa (E-17). `"comprobaciones": { "formato": false }` apaga
  Prettier al editar, para proyectos con su propio formateo.
- Conjunto `bemit` (E-18, E-19), que `detect.mjs` añade a todo proyecto con
  Sass: `itcss.md` (capas de la hoja global, un parcial por bloque, `@layer` y
  todo valor visual como token, también el espacio), `bem.md` (prefijos `o-`,
  `l-`, `c-` y `u-` en la hoja global, el estado primero por ARIA,
  especificidad y clases de la librería) y `responsive.md` (puntos de quiebre
  en un mapa, anchos sólo en los mixins de `tools` y teléfono primero según
  `PRODUCT.md`). 25 rules en siete conjuntos.
- El preset de Stylelint lo hace cumplir: el prefijo de capa en
  `CONFIG.globalSheets`, BEM con o sin prefijo en el resto, sin `#id`, sin
  `!important` fuera de `CONFIG.utilitySheets`, sin anchos en un `@media` fuera
  de `CONFIG.toolsSheets`, las clases de la librería por
  `CONFIG.vendorClasses` y teléfono primero con `CONFIG.mobileFirst`. Los
  nombres se revisan con `scss/selector-class-pattern`, que resuelve el
  anidado (`&__elemento`): en Stylelint 18, la regla del núcleo ya no lo hace.
- `PRODUCT.md` gana «Diseño base» (escritorio o teléfono primero); `vuetify.md`
  explica `$layers` y sus clases `v-`, y `vue/components.md`, qué lleva prefijo
  en un `<style scoped>`.
- `common/code.md` (E-20): un import relativo no sale de su módulo, sin
  barriles, `import type` (lo exige el compilador con `verbatimModuleSyntax`,
  que ahora pide `typescript.md`), orden de imports por Prettier, sin código
  comentado ni `console`, código muerto contado con knip y un `TODO` con el ID
  de su entrada en `ISSUES`. La excepción de lint con motivo pasa aquí desde
  `vue/components.md`. 26 rules en siete conjuntos.
- El preset de ESLint de Vue lo hace cumplir: una regla local rechaza el
  relativo que sale de su módulo, `no-restricted-syntax` los re-exports y
  `no-console` la consola. El de Stylelint pide el motivo de cada
  `stylelint-disable` y señala los que sobran.
- Nuevo `presets/prettier.imports.js`: paquetes, `@/` y relativos con
  @ianvs/prettier-plugin-sort-imports. `adopt` lo une a la configuración de
  Prettier del proyecto y lo estrena con un cambio que sólo toca los imports, y
  propone `strict` y `verbatimModuleSyntax` si el `tsconfig` no los tiene. Los dos
  stacks ganan el script `lint:dead` (knip), que `adopt` mide en la línea base.
- Stack React con tres conjuntos (E-21, E-23): `react`, con
  `react-components`, `react-hooks`, `react-state`, `react-data` (TanStack
  Query con `queryOptions`), `react-structure` y `react-tests`; `react-forms`
  (React Hook Form y Zod) y `react-aria`, que `detect.mjs` añade si el
  proyecto usa React Hook Form o React Aria Components. 34 rules en diez
  conjuntos.
- Preset de oxlint para React, `stacks/react/oxlintrc.json` (E-22), que
  `adopt` copia como `.oxlintrc.json`: las categorías `correctness`,
  `suspicious` y `perf` más las reglas que quedan fuera de ellas (hooks,
  ciclos, consola, `any`, `export *`, `style` en línea, `export default`,
  `forwardRef`, `switch` exhaustivo) y un `override` por carpeta. Los scripts
  del stack fijan oxlint y oxlint-tsgolint en una versión exacta.
- `code.md` ya no promete que el linter rechace todo re-export: oxlint sólo
  ve los `export *`.
- Si una rule propia contradice una de la base, manda la propia (E-24): lo dice
  la plantilla de `CLAUDE.md`, `adopt` compara las rules propias con las de la
  base y anota cada diferencia en `docs/DECISIONS.md`, y `sync-rules` repite la
  comparación con cada rule nueva o actualizada. `sync-rules` también propone
  los conjuntos que `detect.mjs` da y el proyecto no declara.
- La adopción no deja en rojo lo que estaba en verde (E-25): `adopt` anota qué
  pasa antes de empezar, mide la línea base con los presets ya aplicados y paga
  la deuda nueva en la misma rama, antes de integrar, con los commits en orden
  (adopción, deuda, formateo y pre-commit nuevo). `TECH-DEBT.md` lleva los
  números desde el commit de la adopción, y su plantilla cuenta también los
  archivos sin formato.
- Lo de una herramienta, sólo si el proyecto la tiene (E-26): `detect.mjs` da
  los permisos, los scripts y el `verify` del paquete sin lo de Playwright,
  Vitest o husky cuando faltan, y el pre-commit aparte, con husky y
  lint-staged, que se instalan con él. El preset de Stylelint
  gana `CONFIG.bemit`; los hooks propios de `.claude/hooks/` pueden usar
  `console` en oxlint y las globales de Node en ESLint, y `presets/knip.json`
  los declara. `adopt` dice cómo saber si el plugin está en GitHub.
- Un proyecto sin Prettier recibe su configuración del estilo que ya tiene el
  código (E-27): `semi`, `singleQuote` y `printWidth`, la combinación que menos
  archivos cambia (`skills/adopt/prettier-style.mjs`). `.claude/rules/` va en
  `.prettierignore` y `sync-rules` ya no formatea las rules.
- `adopt` propone apagar un hook del plugin sólo si el propio del proyecto
  corre lo mismo, con las mismas opciones (E-28).
- Lo que salió del piloto Vue:
  - El orden de imports entra en su propio commit, justo antes del formateo, y
    las citas del código a un registro movido, después de la deuda (E-29). Su
    dependencia sale aparte en `paquete.formateo`.
  - Una unión con un preset no afloja el lint del proyecto (E-30):
    `skills/adopt/compare-rules.mjs` compara `--print-config` de antes y de
    después y lista lo que se apaga, baja a aviso o cambia de opciones.
  - `bemit` puede quedar como contador si la persona lo decide (E-31): el preset
    de Stylelint exporta `CONFIG` y `stylelintConfig`, y
    `presets/stylelint.bemit.config.js` mide su deuda aparte.
  - El preset de Stylelint acepta un `calc()` o `clamp()` que parte de un token
    y el anillo de foco con `inset`; el de Vue deja varios componentes de
    mentira por prueba, sin valor por defecto en sus props (E-32).
  - `detect.mjs` reconoce los scripts de formato, pruebas y E2E por su comando:
    `verify` usa los nombres reales (`test:unit` en vez de proponer `test`), un
    `build:server` con `tsc` ya no cuenta como script de tipos, y los permisos
    `npm run` salen con esos nombres. La plantilla de `settings.json` ya no
    nombra scripts. Los que reescriben (`--fix`, `--write`) quedan fuera de
    `proyecto.scripts`, que `adopt` corre para la línea base: el de formatear
    todo el repo sale en `proyecto.formatea` y se niega en los permisos.
  - `vue/unit-tests.md` y `react-tests.md` ya no cargan en las pruebas E2E ni
    en las de otro paquete del repo: sus `paths` piden `tests/unit/` o `src/`.
  - `adopt` conserva la sección Git y «Antes de dar por terminado un cambio»
    del `CLAUDE.md`, que lee `ship`, y añade también
    `.claude/settings.local.json` al `.gitignore`.
- El hook de formato deja como está un archivo que en `HEAD` no estaba
  formateado (E-33): en un repo sin formatear, editar una línea ya no formatea
  el archivo entero ni mete ese formato en el commit. Los archivos nuevos y los
  que ya estaban formateados se formatean como antes, y un error de sintaxis
  sigue llegando a Claude. Las plantillas de `CLAUDE.md` y `AGENTS.md` piden lo
  mismo a quien formatea a mano.
- Lo encontrado y no arreglado en el plugin se anota en `docs/ISSUES.md`.
- Para publicarlo: licencia MIT (`LICENSE` y `license` en `plugin.json`), el
  README instala desde GitHub y el repo tiene su CI (`npm ci` y `npm test` con
  Node 22 y 24). Las pruebas comparan los conjuntos y el número de rules que
  nombran el README y `plugin.json` con los de `rules/base`, la versión de los
  cuatro manifiestos con su entrada aquí, y que ningún archivo lleve una ruta
  absoluta de una máquina.

## 2026-12-10 · 0.1.0 · Primera versión

- El estándar `.claude/` para proyectos personales: plantillas de `CLAUDE.md`,
  `AGENTS.md`, `settings.json` y `standard.json`, y rules planas con `paths` y
  su conjunto en la cabecera (E-1).
- 21 rules en seis conjuntos: `common` (2), `ux` (11), `vue` (5), `vuetify` (1),
  `typescript` (1) y `playwright` (1) (E-13).
- Skills `adopt`, `sync-rules`, `product`, `skin`, `card-levels`,
  `review-screen` y `ship`, y hooks de formato y de lint que sólo actúan en
  repos adoptados (E-11).
- Presets de ESLint y Stylelint probados con ESLint 10, Stylelint 18 y
  TypeScript 6.0.
