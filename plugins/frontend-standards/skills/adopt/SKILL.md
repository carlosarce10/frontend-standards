---
name: adopt
description: Adopta el estándar .claude/ de frontend-standards en un repo, nuevo o existente. Crea standard.json, CLAUDE.md, AGENTS.md, permisos, registros en docs/ y presets de lint, y trae las rules base. Úsala cuando pidan adoptar, aplicar o instalar frontend-standards en un proyecto, o preparar un repo nuevo con estas reglas.
---

# Adoptar el estándar

Deja un repo con esta estructura, sin pisar nada de lo que ya tiene:

```text
proyecto/
├── CLAUDE.md                 # 200 líneas o menos, siete secciones
├── CLAUDE.local.md           # opcional y personal (git-ignored)
├── AGENTS.md                 # para Codex y similares: remite a CLAUDE.md y a las rules
├── PRODUCT.md, DESIGN.md     # contexto de uso y piel (/frontend-standards:product, /frontend-standards:skin)
├── docs/                     # README, DECISIONS, TECH-DEBT, ISSUES y CHANGELOG
└── .claude/
    ├── settings.json         # permisos, atribución y el plugin
    ├── settings.local.json   # personal (git-ignored)
    ├── standard.json         # versión y conjuntos de rules
    └── rules/                # rules con paths: las del plugin y las propias (project)
```

Las plantillas están en `${CLAUDE_PLUGIN_ROOT}/templates/`; lo de cada stack
(preset de lint, scripts, secciones de `CLAUDE.md` y permisos), en
`${CLAUDE_PLUGIN_ROOT}/stacks/<stack>/`, y la versión del estándar, en
`${CLAUDE_PLUGIN_ROOT}/rules/base/standard.json`.

## Pasos

1. **Punto de partida.** Raíz de un repo git con el árbol limpio; si no lo está,
   pregunta. Un repo sin commits (`git rev-parse --verify -q HEAD` no da nada)
   nunca sale limpio: antes de seguir, el commit base (ver «Commits», «Si el
   repo no tiene commits»), y recuerda que el repo empezó así para el paso 8.
   Si ya existe `.claude/standard.json` con
   `"estandar": "frontend-standards"`, el repo ya adoptó el estándar: usa
   `/frontend-standards:sync-rules`. Si existe sin esa marca, el repo sigue otro
   estándar: para y dilo. No se adopta encima de otro. La rama de integración
   no siempre es `main`: la dice la sección Git del `CLAUDE.md`; si no,
   pregunta. La rama corta sale de ella, al día con su remoto (`git fetch`
   antes).
2. **Qué tiene el proyecto.** Corre
   `node "${CLAUDE_PLUGIN_ROOT}/skills/adopt/detect.mjs" --rama origin/<rama de integración>`
   y sigue su salida en los pasos siguientes: el stack, los conjuntos (los de
   formularios y de datos, sólo si el código los usa: `proyecto.usa`, con los
   archivos en `proyecto.evidencia`), la configuración de Stylelint, el paquete del stack (scripts, dependencias y
   pre-commit, ya sin lo de las herramientas que el proyecto no tiene), los
   permisos y lo que el proyecto ya tiene (linters, gestor de hooks de git y
   los nombres reales de sus scripts). Si `avisos` no está vacío, dilo antes
   de seguir; sin stack se adoptan sólo los conjuntos del núcleo. **Cómo está
   hoy:** corre los scripts de `proyecto.scripts` (formato, lint, estilos,
   tipos, pruebas, E2E y código muerto, sólo los que comprueban) y el build, y
   anota cuáles pasan. Los de `proyecto.formatea` reescriben el repo: no se
   corren. Lo que está en verde sigue en verde (paso 10). Si el pre-commit del
   proyecto ya formatea (`proyecto.preCommitFormatea`), mira ya si hay formato
   pendiente: el formateo puede tener que ir antes del paso 3 (ver «Commits»,
   E-35).
   **Cómo se integra:** `proyecto.integracion` cuenta en la historia de la
   rama los merges, los PR aplastados (`asunto (#n)`) y los commits directos;
   un rebase no deja rastro; sin remoto, `--rama <rama>`. Confírmalo con la
   persona antes del paso 3: con
   squash o con rebase, la adopción va en dos PR (ver «Commits», «Si la
   integración reescribe los SHA», E-43).
3. **`.claude/standard.json`** desde la plantilla: la marca `estandar` tal
   cual, la versión de la base y los `conjuntos` de `detect.mjs` en `reglas`.
   Sin la marca, los hooks y `sync-rules` ignoran el proyecto. Si el typecheck
   del proyecto tarda más de un minuto, añade
   `"comprobaciones": { "typecheck": false }` para que el hook de cierre no lo
   corra.
4. **`.claude/settings.json`.** Sin él, copia la plantilla; con él, une las
   listas `allow`, `ask` y `deny` de la plantilla sin quitar nada. En los dos
   casos añade a `allow` y `deny` los `permisos` de `detect.mjs`: los del stack,
   los de las herramientas que el proyecto tiene o que instala el paso 8 y los
   `npm run` con los nombres reales de sus scripts (la plantilla no nombra
   ninguno), ninguno más. Enseña el resultado antes de escribirlo.
   - En `extraKnownMarketplaces`, el repo de GitHub del plugin. La fuente del
     marketplace `frontend-standards` sale en `claude plugin marketplace list`:
     si es GitHub, ese repo. Si es una carpeta, el plugin aún no está en
     GitHub: deja fuera ese bloque y `enabledPlugins`, porque una ruta local no
     le sirve a nadie más del equipo.
5. **`CLAUDE.md`.**
   - Sin él, créalo desde la plantilla: cada `{{stack: <sección>}}` con esa
     sección del `claude` del paquete del stack, y cada `{{…}}` con lo que dice
     el repo (los scripts con sus nombres reales). En «Comandos», sólo los
     scripts que el proyecto tiene al terminar: sin Playwright, ni `test:e2e`
     ni el E2E de `verify`. Lo que no sepas queda como pregunta en el reporte.
   - Con él, no lo reemplaces. Haz un mapa sección por sección (se queda, pasa
     a una rule propia, sobra porque ya lo dice una rule base o una herramienta)
     y pide confirmación antes de moverlo. La sección Git y «Antes de dar por
     terminado un cambio» se quedan, con sus pasos de integración:
     `/frontend-standards:ship` las lee para saber la rama principal, cómo se
     integra y qué se verifica. Lleva el párrafo de la plantilla que dice qué
     rule manda si una propia y una base se contradicen. Tiene que quedar en
     200 líneas o menos.
   - Añade `CLAUDE.local.md` y `.claude/settings.local.json` al `.gitignore`.
6. **`AGENTS.md`** desde la plantilla, si no existe. No es una copia tal cual:
   un bloque `{{si <clave>}} … {{fin}}` se queda, sin sus marcas, sólo si esa
   clave de `proyecto.usa` es `true`, y si no, se borra entero. Con `backend` en
   `null`, `detect.mjs` no lo sabe: pregunta si los datos vienen de una API del
   equipo (`true`), de una ajena o de archivos estáticos (`false`). Al terminar
   no queda ninguna `{{`, y todo lo que nombra existe en el proyecto (E-47).
7. **Registros.** Crea en `docs/` los que falten de la plantilla; los números
   de `TECH-DEBT.md` los pone el paso 10, no antes. `TESTING.md` y
   `TESTING-DIAGNOSIS.md` quedan como están en la plantilla: los llena
   `/frontend-standards:test-strategy` (paso 12). Antes de crear `DECISIONS.md`, busca si el proyecto ya lleva sus
   decisiones en otro registro, como un ADR por decisión en su carpeta: lo que
   diga su `CLAUDE.md`, o `git ls-files` con `adr` o `decisi` en la ruta. Si
   lo lleva, se queda como está (E-44): no se crea `DECISIONS.md`, la entrada
   de la adopción (la D-1 de la plantilla) va como una entrada nueva de ese
   registro, en su formato, y `CLAUDE.md` y `docs/README.md` lo nombran. Si
   lleva su deuda en otro sitio, propón moverla; no la dupliques. Al
   mover un archivo, busca con `git grep` quién lo cita: las citas en
   documentación y configuración se cambian en el commit de la adopción, y las
   del código fuente, en su propio commit (ver «Commits»).
8. **Lint.**
   - **Primero, qué linter** (E-41). Si `proyecto.linterAjeno` no es `null`,
     el lint del proyecto corre otro linter que el del stack (o, sin script de
     lint, tiene su configuración, y el hook de cierre lo correría): se decide
     antes que todo lo de abajo y antes que sus opciones (E-39). Con `puente`
     (un proyecto React que lintea con ESLint), propón pasar a oxlint:
     1. Con confirmación, `npm install --no-save` del `puente`
        (eslint-plugin-oxlint, en la versión de oxlint), copia el preset como
        se dice abajo y corre
        `node "${CLAUDE_PLUGIN_ROOT}/skills/adopt/eslint-coverage.mjs" <archivos>`
        con un archivo de cada tipo: un componente, un `.ts`, una prueba y una
        configuración. Sólo lee `eslint.config.*` de ESLint 9: con un
        `.eslintrc` sale con 2 y no hay camino medido; dilo y pregunta.
     2. Cada regla de `conPar` se enciende en `.oxlintrc.json` con su nombre de
        oxlint (`npx oxlint --rules`; `@typescript-eslint/` pasa a
        `typescript/`, salvo las que oxlint sólo tiene con el nombre base, como
        `no-array-constructor`) y sus opciones: pasar a oxlint no afloja
        (E-30). oxlint sale con 1 ante un nombre que no existe. Repite hasta
        que `conPar` quede vacío. El script no compara opciones: si la
        configuración del proyecto escribe opciones para una regla cubierta,
        compáralas con las del preset. Una regla que oxlint sólo tiene en
        `nursery` sale en `sinPar`.
     3. Cada regla de `sinPar` la decide la persona: se queda en ESLint o se
        deja, con su porqué en el registro de decisiones.
     4. Si no se queda ninguna, ESLint sale entero (su configuración, sus
        dependencias y sus permisos) y `lint` pasa a ser
        `linterAjeno.comando`. Si se queda alguna, la configuración de ESLint
        del proyecto no se reescribe: lleva al final
        `...oxlint.buildFromOxlintConfigFile('./.oxlintrc.json', { typeAware: true })`,
        que apaga lo que ya corre oxlint, y un bloque que apaga (`'off'`) las
        de `sinPar` que se dejaron; así ESLint corre sólo las que se quedaron.
        El `puente` pasa a dependencia, fijo en esa versión; `lint` es
        `linterAjeno.comando`, y ESLint va en `lint:eslint`, con
        `--max-warnings 0`, en `verify` justo después de `lint`, con su permiso
        `Bash(npm run lint:eslint)` y su línea en el `lint-staged`
        (`eslint --fix --max-warnings 0 --no-warn-ignored`, después de la de
        oxlint).

     Todo eso entra en el commit de la adopción, y la deuda que saque oxlint,
     en los suyos. Si la persona no quiere pasar a oxlint, el proyecto se queda
     con su ESLint y no recibe nada de oxlint: ni `.oxlintrc.json`, ni oxlint
     ni oxlint-tsgolint, ni sus permisos; en el `lint-staged`, la línea de
     oxlint pasa a `eslint --fix --max-warnings 0 --no-warn-ignored`, y en la
     sección del stack en `CLAUDE.md`, donde dice oxlint va ESLint. El hook de
     cierre corre ESLint. Sin `puente` (un proyecto Vue que lintea con oxlint)
     no hay camino medido: dilo y pregunta.

   - El linter del stack (`paquete.lint`). Sin su configuración en el
     proyecto, copia lo de `paquete.copia` y ajústalo a las rutas reales: en
     ESLint, su bloque `CONFIG` (módulos, archivo de tema, envoltorios de
     avisos y HTTP); en oxlint, `ignorePatterns` (lo generado) y un `override`
     por carpeta con lo que no puede importar, según el mapa de `CLAUDE.md`.
     Con una propia, compárala con el preset y propón cada regla que falte,
     una por una; no la reemplaces. La excepción es un repo que empezó sin
     commits (paso 1): la configuración que lleva el commit base es la del
     generador, y con confirmación la reemplaza el preset (E-40); la unión
     tampoco afloja. Si `copia` está vacío, el stack aún no trae preset: se
     queda la del proyecto.
   - **Una unión no afloja** (E-30). Antes de unir, guarda fuera del repo
     `npx eslint --print-config <archivo>` (o `npx oxlint --print-config`) de
     un archivo de cada tipo: un componente, un `.ts`, una prueba y una
     configuración. Tras unir, repítelo y compara cada par con
     `node "${CLAUDE_PLUGIN_ROOT}/skills/adopt/compare-rules.mjs" antes.json ahora.json`.
     Lo que sale `apagada` o `aviso` vuelve a como lo tenía el proyecto, salvo
     que otra regla haga lo mismo (`selector-class-pattern` por
     `scss/selector-class-pattern`) o que no actúe en ese archivo: dilo en el
     reporte. Lo que sale `opciones`, enséñalo y decide con la persona. Las
     regex salen como `{}`: un patrón que cambia se compara a mano.
   - Igual con `${CLAUDE_PLUGIN_ROOT}/presets/stylelint.config.js`:
     `CONFIG.vue`, `CONFIG.themeTriplets`, `CONFIG.vendorClasses` y
     `CONFIG.bemit` como los da `stylelint` en la salida de `detect.mjs`, más
     los prefijos de otra librería que la hoja global ajuste;
     `CONFIG.mobileFirst` si `PRODUCT.md` dice «Teléfono primero»; y la hoja
     global, las de tokens, familias, `tools` y `utilities` en sus rutas
     reales, y los prefijos de sus tokens (`fontSize`, `fontFamily`, `shadow`
     y `radius`). Sin `bemit`, la hoja global y `tools` no cuentan: sin Sass
     no hay capas ni mixins que pedir. Las clases sin prefijo de la hoja global
     y los anchos escritos en un `@media` son deuda: se pagan como dice el paso
     10, no en el commit de la adopción. El preset pide
     stylelint-config-standard-scss 17 o posterior; con una anterior, propón
     subirla. Con una configuración propia, la unión tampoco afloja: compara
     `npx stylelint --print-config` de una hoja global y de un componente.
   - Prettier y el orden de imports (E-27). Primero `.prettierignore` (créalo
     si no existe): `.claude/rules/`, porque las rules base llegan tal cual y,
     formateadas con el estilo del proyecto, `sync-rules` las vería cambiadas
     en cada sincronización (las propias quedan también sin formatear), y lo
     generado que nadie edita a mano, como los tipos sacados de un contrato.
   - Una configuración de Prettier que ya existe se queda como está. Sin ella,
     con Prettier ya instalado y el `.prettierignore` escrito, corre
     `node "${CLAUDE_PLUGIN_ROOT}/skills/adopt/prettier-style.mjs"`: da
     `semi`, `singleQuote` y `printWidth` del estilo que ya tiene el código, la
     combinación que menos archivos cambia. Enseña sus `candidatos` y escribe
     `prettier.config.js` con esos tres: entra en el commit de la adopción,
     para que el hook de formato no use los valores por defecto de Prettier.
   - El orden de imports (`plugins` e `importOrder` de
     `${CLAUDE_PLUGIN_ROOT}/presets/prettier.imports.js`, y las dependencias
     de `paquete.formateo`) entra en su propio commit, justo antes del
     formateo (E-29), o antes de la adopción si el formateo va primero (E-35). Encendido antes, un pre-commit que ya formatea reordena
     cada archivo que toca un commit de deuda. Para la línea base,
     instala esas dependencias con `npm install --no-save` (con confirmación,
     como toda instalación), une las dos claves, corre `npx prettier --check .`
     y vuelve a quitarlas: marca cada archivo con otro formato o con los
     imports desordenados.
   - El formateo va en su propio commit, después de pagar la deuda, o antes de
     la adopción si el pre-commit del proyecto ya formatea (ver «Commits»):
     `npx prettier --write` con la lista que da `--check`, y sólo con
     confirmación. Hasta ese commit, el hook de formato deja como está cada
     archivo que en `HEAD` no estaba formateado (E-33).
   - **La lista de pendientes** (E-36): lo que la rama no formatea va a un
     bloque al final de `.prettierignore`, con esta cabecera y una ruta por
     línea:

     ```gitignore
     # Sin formatear todavía: cada archivo sale de aquí con un commit sólo de
     # formato, cuyo SHA va a .git-blame-ignore-revs (ver docs/TECH-DEBT.md).
     /src/ruta/al/archivo.ts
     ```

     Prettier no los toca, ni en `format:check`, ni en el pre-commit, ni en el
     hook de formato, y su número va a `TECH-DEBT.md`. Van ahí todos los de
     `--check` si la persona no quiere el formateo, y los que el pre-commit no
     dejaría pasar (ver «Commits», el 5).

   - Código muerto: knip da por archivos sin uso los hooks propios de
     `.claude/hooks/`. Si el proyecto los tiene y no tiene configuración de
     knip (`proyecto.lint.knip`), copia `${CLAUDE_PLUGIN_ROOT}/presets/knip.json`;
     con una, añade su `entry`. Con Vite, knip saca las demás entradas de
     `index.html`.
   - `tsconfig`: si le falta `strict` o `verbatimModuleSyntax`, propón
     encenderlos. Los errores de tipos que aparezcan cuentan en la línea base.
   - Añade los scripts de `paquete.scripts`. `detect.mjs` ya quitó los que el
     proyecto tiene, con ese nombre o con otro que corre lo mismo (`test:unit`
     por `test`, `lint:css` por `lint:styles`), y los de herramientas que no
     tiene (sin Playwright, `test:e2e`), y armó `verify` con los nombres
     reales.
   - Un script de lint o de estilos que ya existe corre su linter con las
     opciones del hook de cierre, o `verify` y el CI dejan pasar lo que el hook
     bloquea (E-39). Las que le faltan salen en `proyecto.opcionesQueFaltan`,
     por script (oxlint con `--type-aware` y `--deny-warnings`; ESLint y
     Stylelint con `--max-warnings 0`): propón añadírselas, con confirmación.
     Lo que salga con ellas es deuda nueva, como la de una regla nueva (paso
     10). Si la persona no las quiere, dilo en el reporte. Un `lint` que pasa a
     ser el del stack (E-41) ya trae las suyas.
   - El pre-commit (`paquete.preCommit`: `prepare`, `lint-staged` y las
     `dependencias` que lo corren) no entra con los scripts ni se instala
     ahora. Sin gestor de hooks de git (`hooksDeGit`), se escribe e instala al
     final con `.husky/pre-commit`, con la deuda pagada (ver «Commits»):
     instalados antes, sin su configuración, knip da husky y lint-staged por
     dependencias sin uso. Con husky, propón lo que falte en el suyo, también
     al final: un `lint-staged` nuevo, con la deuda pendiente, rechazaría los
     commits que la pagan. Con lefthook, `detect.mjs` no trae ni husky ni
     lint-staged.
   - Lista las dependencias de `paquete.dependencias` que faltan e instálalas
     sólo con confirmación.
9. **Rules base:** `node "${CLAUDE_PLUGIN_ROOT}/skills/sync-rules/sync.mjs" --aplicar`.
   Si informa choques de nombre, para y pregunta. **Comprueba que llegaron
   todas:** sin `--aplicar`, el mismo comando no da ni nuevas ni actualizadas.
   Pon en `CLAUDE.md` la lista de las que hay y, si `detect.mjs` no dio `forms` o
   los de datos, la frase de la plantilla que dice cuáles faltan y cuándo se
   traen; si no falta ninguno, esa frase se quita. El reporte dice qué conjuntos
   entraron, con sus rules, y cuáles no y por qué. Después compara cada rule
   propia con las de la base que cubren sus mismos archivos: donde se
   contradicen, manda la propia. Enseña cada diferencia y, con confirmación,
   anótala en el registro de decisiones con las dos rules nombradas. Una rule
   base no se edita en el proyecto.
10. **Línea base**, con lo que dejó el paso 8 y no con la configuración de
    antes. Corre cada paso de `verify` y el código muerto (`lint:dead`), con
    sus nombres reales; compáralos con lo que anotaste en el paso 2 (E-25) y
    pon el número de cada uno en `docs/TECH-DEBT.md`, con esos mismos nombres
    en «Cómo se mide»:
    - **Lo que estaba en verde sigue en verde**, y un paso nuevo de `verify`
      también acaba en verde: la deuda que sacan las reglas nuevas se paga en
      esta rama, en sus propios commits, que bajan su contador a cero antes de
      integrar (ver «Commits»). Si la de un script no cabe en un cambio que se
      revise de una vez, para y pregunta.
    - La de `bemit` (clases sin prefijo en la hoja global y anchos en un
      `@media`) es renombrar clases en hojas y plantillas. Si no cabe, la
      persona puede dejarla como contador (E-31): `CONFIG.bemit` en `false`, la
      copia de `${CLAUDE_PLUGIN_ROOT}/presets/stylelint.bemit.config.js`, el
      script `lint:styles:bemit` (los archivos de `lint:styles` con
      `--config stylelint.bemit.config.js`, fuera de `verify`), su permiso
      `Bash(npm run lint:styles:bemit)` y su fila en `TECH-DEBT.md`. Es la
      única deuda de un preset que se integra sin pagar.
    - Lo que ya estaba en rojo, el código muerto, que no entra en `verify`
      hasta llegar a cero, y la lista de pendientes de formato se quedan en
      `TECH-DEBT.md` con sus puntos abiertos.
11. **CI.** Si el repo tiene CI, propón los dos pasos de
    `${CLAUDE_PLUGIN_ROOT}/templates/ci.yml` que comprueban el tope de
    `CLAUDE.md` y los `paths` de las rules; si no tiene, propón la plantilla
    entera, sin los dos pasos de Playwright si el proyecto no lo usa.
12. **Lo que sigue.** Si faltan `PRODUCT.md` o `DESIGN.md`, propón
    `/frontend-standards:product` y después `/frontend-standards:skin`. Propón
    `/frontend-standards:test-strategy` para llenar `docs/TESTING.md` y su
    diagnóstico: no lo corras aquí, porque mide la suite y la repite. Si el
    proyecto ya tiene hooks propios de Claude que formatean, lintean o
    comprueban tipos, compara cada uno con el del plugin (E-28). En
    `comprobaciones` (`formato`, `lint`, `typecheck`) se apaga sólo lo que el
    propio corre con las mismas opciones: Prettier al editar; para `lint`, las
    dos cosas que apaga, oxlint con `--type-aware` y `--deny-warnings` (o
    ESLint con `--max-warnings 0`) y Stylelint con `--max-warnings 0`;
    `npm run typecheck`. Si el propio corre menos, el del plugin se queda
    encendido y lo dices en el reporte: al cerrar bloquean los dos, y un mismo
    hallazgo puede salir dos veces.

## Commits

La adopción va en una rama corta, que puede quedar en rojo entre un commit y
otro. Se integra cuando cada paso de `verify` que estaba en verde, y cada uno
nuevo, lo está (E-25). Cada commit, con confirmación explícita
(`/frontend-standards:ship`), en este orden:

1. **La adopción:** configuración, rules, registros y scripts. Ni código
   fuente, ni el orden de imports, ni el pre-commit nuevo. `docs/TECH-DEBT.md`
   lleva los números del paso 10, también los de lo que se paga en la rama.
2. **La deuda:** un commit por cada script que el paso 10 dejó en rojo, hasta
   dejarlo en verde. Cada uno baja su contador en `TECH-DEBT.md` y borra sus
   puntos abiertos. No formatees a mano los archivos que tocan: su formato
   llega con el commit 5, que es el que `git blame` ignora (E-33), o ya llegó
   si fue primero (E-35).
3. **Las citas**, si el paso 7 movió un registro que cita el código fuente:
   sólo esas líneas. Va después de la deuda porque un pre-commit que ya
   existía revisa con las reglas nuevas cada archivo que toca.
4. **El orden de imports:** `plugins` e `importOrder` en la configuración de
   Prettier y las dependencias de `paquete.formateo`, que se instalan en este
   commit (E-29). Antes, un pre-commit que ya formatea reordenaría cada
   archivo que toca un commit de deuda, y `git blame` daría ese reordenado a
   un commit que no se puede ignorar.
5. **El formateo**, si el paso 8 lo propuso: sólo formato, y su contador a
   cero. Va después de la deuda porque un pre-commit que ya existía revisa con
   las reglas nuevas cada archivo que el formateo toca. Su SHA entra en
   `.git-blame-ignore-revs` en un commit aparte, justo después: un commit no
   puede llevar su propio SHA. Con squash o con rebase, no: ver «Si la
   integración reescribe los SHA». GitHub lee ese archivo solo; `git blame` en
   local, no (E-34). El commit del SHA, no el de formato, añade a la sección
   Git del `CLAUDE.md` la frase de la plantilla sobre `blame.ignoreRevsFile`,
   si no la tiene. Después propón, con confirmación, correr en el clon
   `git config blame.ignoreRevsFile .git-blame-ignore-revs`. Antes no: con la
   opción puesta y sin el archivo, `git blame` falla.

   Si ya hay un pre-commit que lintea, corre antes sobre la lista sus linters,
   sin `--fix` (E-36): un archivo con hallazgos haría que rechace el commit, y
   su `--fix` metería código en un commit que `git blame` ignora. Esos archivos
   no se formatean: van a la lista de pendientes, en este mismo commit. Guarda
   `git write-tree` antes del commit. Si el pre-commit aun así lo rechaza,
   `HEAD` no se movió: no deshagas nada. Los archivos que nombra su salida
   vuelven a como estaban
   (`git restore --source=HEAD --staged --worktree <archivos>`), pasan a la
   lista y se repite. Si entra, comprueba `git diff --quiet <árbol> HEAD`. Si
   el pre-commit cambió algo, anota cuáles (`git diff --name-only <árbol> HEAD`)
   antes de deshacer el commit (`git reset --soft HEAD~1`), devuélvelos a como
   estaban con el mismo `git restore`, pásalos a la lista y repítelo. Si la
   persona no quiere el formateo, el commit sólo lleva la lista, con todos, y
   no hay SHA que ignorar.

6. **El pre-commit nuevo**, si el proyecto no tenía, o lo que le falte al suyo
   de husky: `prepare`, `.husky/pre-commit`, el bloque de `lint-staged` y las
   dependencias de `paquete.preCommit`, que se instalan en este commit. Antes,
   con la deuda pendiente, rechazaría los commits que tocan esos archivos.
   Comprueba que este commit pase por él.

**Si el pre-commit del proyecto ya formatea** (`proyecto.preCommitFormatea`;
con `null`, pregunta) y `npx prettier --check .`, con el orden de imports
puesto, marca archivos, los commits 4 y 5 y el del SHA van primero, antes de
escribir nada de la adopción (E-35). El pre-commit aún corre las reglas de
antes y deja pasar el formateo; después, cada commit de deuda formatearía
entero cada archivo que toca. El 4 lleva también el `.prettierignore` y, sin
configuración de Prettier, la de `prettier-style.mjs` (paso 8). La frase de
`blame.ignoreRevsFile` entra en `CLAUDE.md` con la adopción, y el `git config`
se propone tras el commit del SHA. Si lo que corre el pre-commit da hallazgos
en algún archivo de la lista, ese archivo va a la lista de pendientes, como en
el 5 (E-36): el lint en rojo no obliga a volver al orden de arriba.

**Si la integración reescribe los SHA** (squash o rebase, confirmado en el
paso 2; E-43), el commit que `git blame` ignora tiene que estar en la rama de
integración, y su SHA se lee de ella después de integrar: el de la rama corta
no existe ahí, y `git blame` lo salta sin avisar. La adopción va en dos PR:

- **El primero, sólo el orden de imports y el formateo** (los commits 4 y 5,
  con lo que dice el párrafo de arriba: el `.prettierignore`, la configuración
  de `prettier-style.mjs` si no había y la lista de pendientes de E-36), antes
  de escribir nada de la adopción, aunque el pre-commit no formatee: antes de
  la adopción, el pre-commit aún corre las reglas de antes. Si
  `npx prettier --check .`, con el orden de imports puesto, no marca nada, no
  hay primer PR, salvo que ya se haya integrado: si la configuración de
  Prettier ya trae el orden de imports del plugin y `.git-blame-ignore-revs`
  no lleva su SHA, pregunta si un PR de formato de esta adopción ya entró; si
  es así, es la vuelta. Ábrelo con `/frontend-standards:ship`, diciéndole que
  se integra por PR con squash (o con rebase), porque el `CLAUDE.md` aún no
  lo dice: para en `gh pr create`, y tú también. El reporte dice que se
  integra con squash y que después se vuelve a correr `adopt`. Si la rama de
  integración se mueve antes de integrarlo, el PR se rehace sobre ella al día
  (se descartan sus commits y se repiten los comandos) en vez de resolver
  conflictos.
- **Al volver**, `git fetch`, y la rama corta sale de la de integración al
  día. El SHA es el del commit que dejó el primer PR
  (`gh pr view <PR> --json mergeCommit`; si no, pregúntalo): con squash, el
  único; con rebase, el último, que es el de formato. Tiene que estar en la
  rama (`git merge-base --is-ancestor <SHA> origin/<rama>`). Vuelve a medir
  `npx prettier --check .`: lo que llegó sin formato entre los dos PR va a la
  lista de pendientes.
- **El segundo PR, todo lo demás**, en el orden de arriba sin el 4 ni el 5: la
  adopción, la deuda, las citas, el SHA en `.git-blame-ignore-revs` (con la
  frase de `blame.ignoreRevsFile` en `CLAUDE.md`) y el pre-commit nuevo. Al
  integrarlo, la adopción y la deuda quedan en un solo commit de la rama de
  integración; el PR los conserva por separado para revisarlos. Antes de
  abrirlo, `detect.mjs --rama origin/<rama>` comprueba que cada SHA del archivo
  esté en la rama de integración (`proyecto.ignoreRevs.fuera` vacío); sin
  `--rama` mira la rama corta, que los tiene todos. En el CI no: un checkout de
  un solo commit los daría por fuera.

La sección Git del `CLAUDE.md` dice que se integra por PR con squash (o con
rebase); si sale de la plantilla, esa es su viñeta de integrar. Desde ahí, un
commit que sólo reformatea (un archivo que sale de la lista de pendientes) va
en su propio PR, y su SHA, en el siguiente.

**Si el repo no tiene commits** (lo ve el paso 1; si `detect.mjs` corre antes,
`proyecto.git` es `sin-commits` y sale en `avisos`), es uno recién creado: todo
está sin seguimiento, `git switch -c` no saca la rama corta de ninguna base (le
cambia el nombre a la rama sin commits) y la recuperación del 5 necesita
`HEAD`. Antes de escribir nada de la adopción, el primer commit va en la rama
principal con lo que dejó el generador, tal cual (E-40): enseña lo que entra
(`git status --porcelain --untracked-files=all`), comprueba que el `.gitignore`
deja fuera `node_modules`, la salida del build y los `.env`, y haz el commit
con confirmación. Desde ahí es un repo como cualquier otro: la rama corta sale
de ese commit y los commits siguen el orden de arriba. La deuda que trae la
plantilla se paga en sus propios commits (la de Vite para React ya da hallazgos
con los dos presets), y sin formato pendiente no hay commit 5 ni
`.git-blame-ignore-revs`. La configuración del linter que dejó el generador sí
se reemplaza por el preset (paso 8).

## Reporte

Las secciones de `AGENTS.md` (Cambios, Criterios de aceptación, Verificación,
Fuera de alcance), más el mapa de secciones del `CLAUDE.md` si ya existía y la
comparación de la línea base con lo que pasaba antes de empezar. Con squash o
con rebase, el de la primera parte nombra el PR de formato, que se integra
antes que nada, y dice que después se vuelve a correr `adopt` (E-43).

## Qué no hacer

- Reemplazar un `CLAUDE.md`, la configuración de un linter o un `settings.json`
  que ya existen. La del linter en un repo que empezó sin commits, sí: es la
  del generador (E-40). La de ESLint sale al pasar a oxlint, con lo que no
  tiene par a salvo (E-41).
- Aflojar al unir un preset una regla que el proyecto ya cumplía (E-30).
- Pagar la deuda en el commit de la adopción, o integrar con algo en rojo que
  antes estaba en verde (E-25). Con squash, la adopción y la deuda se juntan
  al integrar el segundo PR; en la rama siguen aparte (E-43).
- Poner en `.git-blame-ignore-revs` el SHA de un commit de la rama corta
  cuando la integración reescribe los SHA (E-43).
- Inventar el stack, los comandos o la estructura: se leen del repo.
