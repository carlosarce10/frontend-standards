# Decisiones del plugin

Cada decisión lleva su porqué y lo descartado. Los IDs van con `E-` para no
confundirse con las `D-n` de cada proyecto. Las marcadas como **provisional**
esperan confirmación.

## E-1 · El estándar `.claude/`: rules planas con `paths` y su conjunto en la cabecera

- **Fecha:** 2026-12-10
- **Decisión:** un proyecto lleva `CLAUDE.md` (200 líneas o menos), `AGENTS.md`
  y `.claude/` con `settings.json`, `standard.json` (`version` y `reglas`) y
  `rules/`. `sync-rules` copia planas a `.claude/rules/` las rules de los
  conjuntos de `reglas`; cada una dice en su cabecera de qué conjunto es
  (`# conjunto: ux · viene de frontend-standards (rules/base); se cambia allí, no aquí`).
  Las propias del proyecto llevan `# conjunto: project` y no se tocan: si se
  llaman igual que una de la base, es un choque y se avisa. Las sobrantes se
  listan y sólo se borran si se pide.
- **Por qué:** es el estándar que ya sigo, y deja todas las rules de un proyecto
  en un solo sitio, sin importar de dónde vienen. Un plugin no puede cargar
  rules por sí mismo, así que se copian.
- **Descartado:** una subcarpeta `.claude/rules/frontend-standards/` con un manifiesto de
  hashes (separa mejor lo del plugin, pero se aparta del estándar); enlaces
  simbólicos (fuera del repo piden aprobación y pierden `paths`);
  `~/.claude/rules/` (alcanzaría también repos que no son míos); un `CLAUDE.md`
  por capa (sigue disponible para notas propias, pero no se puede sincronizar).
- **Consecuencia:** un cambio hecho a mano en una rule de la base se pierde en
  la siguiente sincronización. `sync-rules` pide revisar el diff de cada rule
  actualizada antes de aplicar.

## E-2 · Las rules hablan de roles; la piel liga roles a tokens

- **Fecha:** 2026-12-10
- **Decisión:** las rules dicen «acción principal», «estructura», «cifra
  destacada», «estado» y «neutros». `DESIGN.md` y `.claude/rules/skin.md` de
  cada proyecto dicen qué token es cada rol.
- **Por qué:** el mismo método sirve a marcas distintas. La acción principal
  puede ser el primario en un proyecto y otro color en el siguiente.
- **Descartado:** prohibir `secondary` en el preset (queda como opción,
  `CONFIG.forbiddenThemeColors`).

## E-3 · Lo que cambia según quién usa la app vive en `PRODUCT.md`

- **Fecha:** 2026-12-10
- **Decisión:** el objetivo táctil, la letra mínima y la del cuerpo, los anchos,
  la zona horaria y si el encabezado admite acciones se leen de la tabla
  «Restricciones» de `PRODUCT.md`.
- **Por qué:** un punto de venta para personas mayores y un tablero de oficina
  piden números distintos con las mismas reglas.

## E-4 · El encabezado admite acciones de página, nunca filtros (provisional)

- **Fecha:** 2026-12-10
- **Decisión:** el encabezado lleva el título, el contexto y, como mucho, las
  acciones de la página. Filtros, búsqueda y selectores van en la barra. Un
  proyecto que pide pantallas tranquilas lo deja en sólo texto desde
  `PRODUCT.md`.
- **Por qué:** es el patrón más conocido en paneles de administración. Dejar el
  encabezado en sólo texto es mejor para pantallas que se miran todo el día, y
  queda como opción.
- **Descartado:** encabezado sólo con texto en todos los proyectos.

## E-5 · Sin tarjetas dentro de tarjetas (provisional)

- **Fecha:** 2026-12-10
- **Decisión:** dentro de una tarjeta, los grupos se separan con espacio, un
  divisor o una región tenue sin borde ni sombra.
- **Por qué:** una caja dentro de otra suma ruido sin sumar jerarquía.
- **Descartado:** tarjetas anidadas teñidas.

## E-6 · Sombra, radio y tamaño de letra sólo por token

- **Fecha:** 2026-12-10
- **Decisión:** Stylelint sólo admite `var(--shadow-*)`, `var(--radius-*)` y
  `var(--font-size-*)` fuera de las hojas de tokens. Que la piel use sombras o
  no es decisión de la piel (`CONFIG.allowElevation`).
- **Por qué:** es la misma regla para una piel con sombras que para una sin
  ellas: el valor vive en un solo sitio.

## E-7 · Identificadores en inglés y contenido en español

- **Fecha:** 2026-12-10
- **Decisión:** identificadores, archivos, carpetas y commits en inglés;
  interfaz, comentarios, documentación y rules en español. Las claves de
  `standard.json` (`reglas`, `conjuntos`, `comprobaciones`) siguen el estándar
  `.claude/`, en español.

## E-8 · `npm run verify` es exactamente el CI

- **Fecha:** 2026-12-10
- **Decisión:** `verify` corre formato, lint, estilos, tipos, unitarias, build y
  E2E. Para iterar, las piezas se corren sueltas, y los hooks revisan lo editado
  en cada respuesta.
- **Por qué:** un solo comando que, en verde, garantiza el CI en verde.

## E-9 · Registros del proyecto

- **Fecha:** 2026-12-10
- **Decisión:** `docs/DECISIONS.md` (`D-n`), `docs/ISSUES.md` (`I-n`),
  `docs/TECH-DEBT.md` (contadores que sólo bajan, con su comando) y
  `docs/CHANGELOG.md`.
- **Descartado:** un registro de deuda de diseño aparte. Con el lint en error
  desde el primer día, la deuda de diseño se cuenta en `TECH-DEBT.md`.

## E-10 · Iconos de `@mdi/js`

- **Fecha:** 2026-12-10
- **Decisión:** iconos SVG de `@mdi/js`, no la fuente completa.
- **Por qué:** sólo se empaquetan los iconos que se usan.

## E-11 · Los hooks sólo actúan en repos adoptados

- **Fecha:** 2026-12-10
- **Decisión:** los hooks buscan `.claude/standard.json` de la ruta del archivo
  hacia arriba; sin él no hacen nada. El Stop corre ESLint y Stylelint sólo si
  el proyecto los tiene instalados y configurados, y `npm run typecheck` si el
  script existe. `"comprobaciones": { "lint": false }` o `{ "typecheck": false }`
  en `standard.json` los apaga. Un typecheck que no termina en 150 s no
  bloquea, y el Stop bloquea una sola vez por turno.
- **Por qué:** el plugin se instala una vez para todos los proyectos de la
  máquina, y no debe tocar repos que no lo adoptaron.
- **Ampliada por E-15:** el archivo solo no basta, porque otro estándar usa el
  mismo; hace falta la marca `estandar`. Y el plugin ya no se instala para
  toda la máquina, sino por proyecto.
- **Ampliada por E-17:** el Stop corre también oxlint, todo comparte un plazo, y
  `comprobaciones` gana `formato`.

## E-12 · Los presets se copian al proyecto

- **Fecha:** 2026-12-10
- **Decisión:** `adopt` copia `eslint.config.js` y `stylelint.config.js` a la
  raíz del proyecto, con un bloque `CONFIG` para sus rutas.
- **Por qué:** un proyecto no puede importar archivos de un plugin instalado.
- **Revisar:** con tres proyectos o más siguiendo el estándar, pasar los presets
  y los tokens base a un paquete npm propio, para actualizarlos sin copiar.

## E-13 · Conjuntos por tecnología

- **Fecha:** 2026-12-10
- **Decisión:** seis conjuntos: `common` (documentación y pruebas), `ux`,
  `vue`, `vuetify`, `typescript` y `playwright`. Un proyecto declara sólo los
  que usa.
- **Por qué:** un proyecto en JavaScript no carga las reglas de TypeScript, uno
  sin E2E no carga las de Playwright, y uno con Vue sin Vuetify no carga las de
  Vuetify.
- **Ampliada por E-16:** los conjuntos de un framework viven en su paquete de
  `stacks/`; el resto es el núcleo.

## E-14 · El plugin se llama `frontend-standards`

- **Fecha:** 2026-12-14
- **Decisión:** el marketplace, el plugin y el repo se llaman
  `frontend-standards`. Se instala con `frontend-standards@frontend-standards`,
  las skills se llaman `/frontend-standards:<skill>` y la cabecera de las rules
  dice `viene de frontend-standards (rules/base)`.
- **Por qué:** «estilo» describía sólo la parte visual, y el plugin ya cubre
  estructura del código, imports, lint y más de un framework. El nombre tiene
  que servir en cualquier proyecto que lo traiga desde el repo.
- **Descartado:** nombres de marca propia (no dicen qué trae) y uno por
  framework (E-13 y la frontera de stacks lo resuelven dentro de un solo
  plugin).
- **Consecuencia:** se parece al plugin de trabajo `frontend-skills`. Los dos
  conviven porque cada uno se instala por proyecto.

## E-15 · La marca `estandar` en `standard.json` y la instalación por proyecto

- **Fecha:** 2026-12-14
- **Decisión:** el `.claude/standard.json` de un proyecto adoptado lleva
  `"estandar": "frontend-standards"`, igual que `rules/base/standard.json`.
  Los hooks y `sync.mjs` sólo actúan si coinciden; el primer `standard.json`
  de la ruta hacia arriba decide, aunque un directorio padre sea de este
  estándar. El README instala el plugin con `--scope project` o `local`.
- **Por qué:** el estándar de trabajo usa el mismo archivo con los mismos
  campos. Sin la marca, un plugin instalado para el usuario correría sus
  hooks en esos repos, y un `sync-rules` lanzado ahí por error pisaría rules
  de un conjunto con el mismo nombre (`common`). Además, `claude plugin
install` instala para el usuario si no se le da `--scope`.
- **Descartado:** otro nombre de archivo (rompe el estándar `.claude/`
  compartido); detectar el estándar por la cabecera de las rules (un repo
  recién adoptado aún no tiene rules); confiar sólo en instalar por proyecto
  (un descuido con el ámbito bastaba para tocar repos ajenos).
- **Consecuencia:** un `standard.json` sin la marca se ignora, y `adopt` no
  adopta encima de otro estándar.

## E-16 · Un núcleo sin framework y un paquete por stack, en un solo plugin

- **Fecha:** 2026-12-14
- **Decisión:** lo que depende del framework vive en `stacks/<stack>/`:
  `stack.json` (qué dependencias lo delatan, qué conjuntos aporta, el linter,
  la configuración de Stylelint, los permisos y el vocabulario propio), el
  preset del linter, los scripts y las secciones de `CLAUDE.md`. Todo lo demás
  (rules del núcleo, plantillas, skills, hooks y el preset de Stylelint) no
  nombra un framework. `adopt` corre `detect.mjs`, que lee el `package.json`
  del proyecto y dice qué tomar. Hay dos stacks: `vue` y `react`.
- **Por qué:** 14 de las 21 rules y 5 de las 7 skills ya eran comunes, y las
  rules se copian por conjunto, así que un proyecto React nunca recibe las de
  Vue aunque vivan en el mismo plugin. Lo que estaba mal era que lo de Vue se
  colaba en lo común; una frontera con prueba lo evita.
- **Descartado:** un plugin o un repo por framework (triplica el núcleo, que
  empieza a divergir, y pide una versión y una sincronización por plugin);
  ramificar en la prosa de `adopt` («si es Vue…, si es React…»), que nadie
  prueba.
- **Consecuencia:** un stack nuevo (Angular, cuando haya un proyecto) es una
  carpeta en `stacks/` con su `stack.json`; las pruebas exigen que apunte a
  conjuntos y archivos que existen y que la plantilla de `CLAUDE.md` tenga
  sus secciones.

## E-17 · El hook de cierre corre el linter del stack dentro de un solo plazo

- **Fecha:** 2026-12-14
- **Decisión:** el Stop corre oxlint sobre el JavaScript y el TypeScript
  editados si el proyecto lo configura (`.oxlintrc.json`), con `--type-aware`
  si tiene `oxlint-tsgolint`; ESLint y Stylelint, como antes. Todas las
  comprobaciones de todos los proyectos comparten un plazo de 220 s, por debajo
  de los 240 s del `timeout` del Stop; lo que no cabe o se corta no bloquea y
  se avisa con un `systemMessage`. `comprobaciones` gana `formato`, que apaga
  Prettier al editar pero sigue anotando el archivo para el Stop.
- **Por qué:** un proyecto con oxlint se quedaba sin lint al cerrar. Y los topes
  sueltos (ESLint 90 s, Stylelint 60 s, typecheck 150 s) sumaban 300 s:
  Claude Code podía cortar el hook a medias, sin decir qué faltó. Un proyecto
  con hooks propios necesita apagar también el formato para no correrlo dos
  veces.
- **Descartado:** pasar los `.vue` a oxlint (sólo lee bien JavaScript y
  TypeScript, y en Vue ya está ESLint); subir el `timeout` del Stop, que sólo
  alarga la espera de cada respuesta.
- **Amplía E-11.**
- **Precisada por E-28:** un hook propio apaga sólo lo que corre igual que el
  del plugin.

## E-18 · BEMIT: ITCSS en la hoja global y BEM con el prefijo de su capa

- **Fecha:** 2026-12-14
- **Decisión:** la hoja global se ordena en las capas de ITCSS (`settings`,
  `tools`, `generic`, `elements`, `objects`, `components`, `utilities`), un
  parcial por bloque registrado en `main.scss`. Toda clase que define lleva el
  prefijo de su capa: `o-` y `l-` en `objects`, `c-` en `components` y `u-` en
  `utilities`; el estado sale primero de ARIA o del atributo nativo, y si no,
  de `is-`/`has-`. Los estilos con ámbito de un componente usan BEM sin
  prefijo. `@layer` sólo si nada queda fuera de capa (Vuetify 3 trae
  `$layers: false`).
- **Por qué:** los tres proyectos de referencia aplicaban BEMIT de tres formas.
  El prefijo dice la capa de una clase global con sólo leerla, y en un
  componente con ámbito no aporta nada. `l-` va con `o-` siguiendo el orden de
  ITCSS: el marco de la página es maquetación, no un componente.
- **Descartado:** prefijo también en los estilos con ámbito (renombrar cada
  componente para nada); utilidades sin prefijo (chocan con las de la
  librería); `@layer` siempre, que con una librería sin capas pierde contra
  todo su CSS.
- **Consecuencia:** Stylelint 18 dejó de resolver el anidado en
  `selector-class-pattern` (acepta `resolveNestedSelectors` y no hace nada); el
  preset usa la regla de stylelint-scss, que sí lo hace.

## E-19 · Anchos sólo en los mixins y teléfono primero por proyecto

- **Fecha:** 2026-12-14
- **Decisión:** un `@media` por ancho o alto sólo se escribe dentro de un mixin
  de `tools`, con los puntos de quiebre en un mapa de `settings`, en `em`. Las
  consultas que no son de tamaño se escriben directas. Teléfono primero es una
  opción del proyecto («Diseño base» en `PRODUCT.md`, `CONFIG.mobileFirst`):
  con ella, los mixins sólo suman con `min-width`.
- **Por qué:** un número suelto en un componente es un punto de quiebre que
  nadie más conoce. Y no todos los proyectos son de teléfono: dos de los tres
  de referencia son de escritorio primero.
- **Descartado:** teléfono primero para todos; prohibir `max-width` sin mirar
  el proyecto.

## E-20 · Imports y limpieza: cada regla, en la herramienta que la ve

- **Fecha:** 2026-12-14
- **Decisión:** `common/code.md` fija imports y limpieza para todo stack, y
  cada regla la hace cumplir la herramienta que mejor la ve. Un relativo que
  sale de su módulo, una regla local de ESLint que resuelve la ruta contra la
  carpeta de módulos. `import type`, el compilador con `verbatimModuleSyntax`.
  El orden (paquetes, `@/`, relativos), Prettier con
  @ianvs/prettier-plugin-sort-imports. El código muerto, knip como contador de
  `TECH-DEBT` que entra en `verify` al llegar a cero. El motivo de una
  excepción de lint, Stylelint en estilos; en el código queda en prosa.
- **Por qué:** una regla en prosa sin herramienta se olvida, y la misma regla
  en dos herramientas se contradice. Prettier ya corre en los dos stacks y al
  editar; oxlint no tiene regla de orden. Los grupos van sin línea en blanco
  entre ellos porque así se escriben ya: en los dos proyectos de referencia,
  separarlos subía el primer reordenado de 36 a 91 archivos y de 88 a 142.
- **Descartado:** un `regex` por profundidad junto a las fronteras (sólo ve
  `../` contados; la regla local cubre cualquier ruta); `consistent-type-imports`
  de typescript-eslint (con la config de Vue enciende el lint con tipos, pide un
  tsconfig y falla en un `.vue` sin `<script>`); el orden con un plugin de
  ESLint (no llega a React); knip en `verify` desde el principio (un proyecto
  existente arranca con decenas de hallazgos); un plugin de ESLint para el
  motivo de los `eslint-disable` (una dependencia más por una regla); una línea
  en blanco entre grupos.
- **Consecuencia:** al adoptar, `prettier --check` falla en cada archivo con
  los imports desordenados; `adopt` propone un cambio que sólo toca los imports,
  antes de cualquier otro. El plugin además ordena los nombres dentro de las
  llaves (los `type` al final) y une los imports repetidos de un mismo
  archivo, sin opción para evitarlo. Los ciclos y el código comentado quedan
  en prosa.

## E-21 · El conjunto React: lo del proyecto de referencia, salvo deprecación o fallo

- **Fecha:** 2026-12-14
- **Decisión:** las rules de `react` y `react-aria` salen de lo que ya hace el
  proyecto React de referencia, comparado regla por regla con la
  documentación oficial (react.dev, TanStack, React Router, React Hook Form,
  Zod, Testing Library). Donde difieren, gana la fuente si lo del proyecto
  está deprecado o deja pasar un fallo; si es estilo, gana el proyecto. Así
  quedaron `<Ctx value>` en vez de `<Ctx.Provider>`, `queryClient.query()` en
  vez de `fetchQuery`, un error boundary en la ruta raíz y la memoización
  según haya o no React Compiler. `queryOptions` en vez de la key exportada
  aparte lo decidió Carlos: es estilo, pero junta key y función en un solo
  sitio.
- **Por qué:** una rule que el proyecto ya cumple se adopta sin ruido, y una
  que corrige algo deprecado evita deuda nueva.
- **Descartado:** activar React Compiler al adoptar (es un cambio de build);
  las Actions de React para formularios (sin validación por campo con el
  esquema); un store global (ningún proyecto de referencia lo necesita);
  exigir `ComponentProps` sobre los `*HTMLAttributes`; archivos en
  kebab-case.

## E-22 · Preset de oxlint: categorías más reglas sueltas, en versión exacta

- **Fecha:** 2026-12-14
- **Decisión:** `correctness` como error y `suspicious` y `perf` como aviso
  (`--deny-warnings` los vuelve fallo), más las reglas de otras categorías que
  piden las rules. oxlint y oxlint-tsgolint van en versión exacta. Las
  carpetas se limitan con un `override` de `no-restricted-imports` por
  carpeta, que repite las restricciones comunes porque oxlint reemplaza las
  opciones en vez de sumarlas.
- **Por qué:** las categorías atrapan más que una lista cerrada (el estado
  derivado en un efecto sólo cae por `perf`), y oxlint publica cada semana: una
  versión nueva puede sumar reglas a una categoría. Sobre el proyecto de
  referencia, el preset da 5 hallazgos nuevos: un `export default` que va como
  excepción, dos `style` en una página de desarrollo y dos `switch`
  incompletos.
- **Descartado:** sólo una lista de reglas; `react/no-multi-comp`, que no
  distingue el auxiliar privado; `unicorn/filename-case`, que sólo vería
  snake_case y trae otras reglas de `unicorn`; `consistent-type-imports`
  (E-20); los plugins de TanStack Query y Testing Library como plugins JS de
  oxlint, todavía en alfa.
- **Consecuencia:** oxlint no ve un re-export con nombre ni una condición de
  JSX que pinta un `0`: quedan en las rules y en la revisión.

## E-23 · Los formularios, en su propio conjunto como React Aria

- **Fecha:** 2026-12-15
- **Decisión:** `react-forms.md` sale del conjunto `react` y pasa a
  `react-forms`, que `detect.mjs` añade si el proyecto tiene `react-hook-form`.
  `react-state.md` y `react-aria.md` sólo la citan para un formulario de React
  Hook Form. `sync-rules` corre `detect.mjs` y propone los conjuntos que da y
  que `reglas` no declara.
- **Por qué:** en el piloto, un proyecto React sin React Hook Form recibía una
  rule que se carga en cada `Form.tsx` y pide una librería que no usa. Una
  rule de una librería llega sólo a quien la usa, como ya hacía `react-aria`.
  Sin el aviso de `sync-rules`, un proyecto que empieza a usarla después de
  adoptar nunca recibiría su conjunto.
- **Descartado:** dejarla en `react` y resolverlo con la precedencia de E-24,
  que obligaría a cada proyecto sin la librería a anotar la misma diferencia;
  hacer condicional también `react-data.md`, que además de TanStack Query cubre
  el cliente HTTP y sus errores, que valen sin la librería. Se revisa si llega
  un proyecto React sin TanStack Query.

## E-24 · Si una rule propia contradice una base, manda la propia

- **Fecha:** 2026-12-15
- **Decisión:** la plantilla de `CLAUDE.md` lo dice en un párrafo, y cada
  diferencia tiene su entrada en el `docs/DECISIONS.md` del proyecto, con las
  dos rules nombradas. `adopt` compara las rules propias con las de la base que
  cubren sus mismos archivos (paso 9), y `sync-rules` repite la comparación con
  cada rule nueva o actualizada.
- **Por qué:** las dos rules se cargan a la vez, así que Claude recibía
  instrucciones opuestas, y `sync.mjs` sólo ve choques de nombre. En el piloto
  salieron cuatro: `vi.mock` frente a MSW, la query key exportada frente a
  `queryOptions`, un módulo de dominio que importan dos funcionalidades y
  formularios sin React Hook Form.
- **Descartado:** que mande la base (el proyecto decidió con su contexto y su
  rule es la más específica); una lista en `standard.json` de rules base que no
  se copian, que esconde la diferencia en vez de anotarla; editar la rule base
  en el proyecto, que se pierde en la siguiente sincronización.

## E-25 · La adopción no deja en rojo lo que estaba en verde

- **Fecha:** 2026-12-15
- **Decisión:** `adopt` anota qué scripts pasan antes de tocar nada (paso 2) y
  mide la línea base después de aplicar los presets (paso 10). Cada paso de
  `verify` que estaba en verde, y cada uno nuevo, acaba en verde antes de
  integrar: la deuda que sacan las reglas nuevas se paga en la misma rama, en
  commits aparte. Orden: adopción, deuda, formateo y pre-commit nuevo; la rama
  puede quedar en rojo entre uno y otro. Si la deuda de un script no cabe en un
  cambio que se revise de una vez, `adopt` para y pregunta. `TECH-DEBT.md`
  lleva los números de la línea base desde el commit de la adopción, y cada
  commit de deuda baja el suyo; al integrar quedan lo que ya estaba en rojo y
  el código muerto. El SHA del formateo entra en `.git-blame-ignore-revs` en el
  commit siguiente.
- **Por qué:** en el piloto React, `npm run lint` pasó de 0 a 11 hallazgos con
  el preset. El CI saldría en rojo en el siguiente push, el hook de cierre del
  proyecto bloqueaba cada turno y el pre-commit, al activarse, rechazaba el
  propio commit de la adopción. La línea base, medida antes de aplicar el
  preset, daba 0. El formateo va después de la deuda porque un pre-commit que
  ya existía revisa con las reglas nuevas cada archivo que toca, y el
  pre-commit nuevo va al final porque con la deuda pendiente rechazaría esos
  commits. Probado a mano en el clon del piloto: seis commits en ese orden
  dejan `verify` en verde, el último pasa por el pre-commit y el pre-commit
  rechaza deuda nueva.
- **Descartado:** dejar fuera de `verify`, del CI y del pre-commit cada script
  que la línea base deja en rojo hasta que llegue a cero, como knip: la deuda
  vive sin nada que la frene y `verify` cambia de un proyecto a otro. Pagarla
  en el commit de la adopción, que mezcla configuración y código en un diff.
- **Consecuencia:** un proyecto con mucha deuda, como las clases sin prefijo de
  una hoja global, no integra la adopción hasta pagarla, salvo que la persona
  decida otra cosa cuando `adopt` pregunta.

## E-26 · Lo de una herramienta o un conjunto, sólo si el proyecto lo tiene

- **Fecha:** 2026-12-15
- **Decisión:** `detect.mjs` da los permisos (`skills/adopt/permisos.json`),
  los scripts y el `verify` del paquete del stack según las herramientas que el
  proyecto tiene o que instala la adopción: sin Playwright no hay `test:e2e` ni
  sus permisos; sin Vitest, ni su `test` ni `npx vitest`; con lefthook, ni
  husky ni lint-staged. El preset de Stylelint gana `CONFIG.bemit`: sin el
  conjunto `bemit` no pide prefijos de capa ni anchos sólo en mixins. Los
  hooks propios del proyecto (`.claude/hooks/**`) corren en Node: oxlint les
  admite `console`, ESLint de Vue les da las globales de Node y
  `presets/knip.json` los declara como entrada. El pre-commit (`prepare`,
  `lint-staged` y sus dependencias, husky y lint-staged) sale de `detect.mjs`
  aparte de los scripts y de las demás dependencias, para el último commit
  (E-25).
- **Por qué:** en el piloto, el borrador de `settings.json` traía permisos de
  Playwright a un proyecto sin él, `verify` llamaba a `test:e2e`, Stylelint
  sacó 45 errores de prefijos y uno de un ancho en un proyecto sin Sass, y
  oxlint y knip marcaban los hooks propios del proyecto (ESLint de Vue marca
  `process` en ellos). Instalados con lo demás, knip daba husky y lint-staged
  por dependencias sin uso hasta el último commit. En `detect.mjs` queda
  probado; en la prosa de `adopt` dependía de que la sesión lo notara.
- **Descartado:** apagar también BEM, `#id` y `!important` sin `bemit`, que no
  dependen de Sass y valen en CSS plano; repetir en `knip.json` las entradas
  por defecto de knip, que avisa de cada patrón sin coincidencias.

## E-27 · Prettier con el estilo del código, y las rules base fuera de Prettier

- **Fecha:** 2026-12-15
- **Decisión:** un proyecto sin configuración de Prettier la recibe con
  `semi`, `singleQuote` y `printWidth` (80, 100 o 120) del estilo que ya
  tiene: `skills/adopt/prettier-style.mjs` prueba las doce combinaciones con el
  Prettier del proyecto, sobre los mismos archivos que `prettier --check .`, y
  se queda con la que menos archivos cambia; con empate, la de Prettier por
  defecto. `.claude/rules/` va en `.prettierignore`, y `sync-rules` ya no
  formatea las rules que trae.
- **Por qué:** en el piloto, el primer `prettier --write` a 80 columnas cambió
  31 archivos (+504/−134), casi todo por partir líneas, y la sesión eligió el
  ancho probando a mano 80 y 100. Sobre el mismo `main`, con el
  `.prettierignore` de la adopción, el script elige 120: 17 archivos, frente a
  29 a 100 y 41 a 80 (sin contar el orden de imports).
  Y las rules base formateadas con el estilo del proyecto (sin punto y coma en
  sus ejemplos) dejan de ser iguales a la base: `sync.mjs` compara el
  contenido y las daría por actualizadas en cada sincronización.
- **Descartado:** los valores por defecto de Prettier, que cambian casi todo el
  repo sin motivo; medir más opciones (`trailingComma`, `arrowParens`…), que
  multiplican las combinaciones para cambios menores; ignorar sólo las rules de
  la base, que se copian planas a la misma carpeta que las propias y no se
  distinguen por la ruta.
- **Consecuencia:** las rules propias de `.claude/rules/` tampoco se formatean.

## E-28 · Un hook propio apaga el del plugin sólo si corre lo mismo

- **Fecha:** 2026-12-15
- **Decisión:** `adopt` (paso 12) propone apagar `formato`, `lint` o
  `typecheck` en `comprobaciones` sólo si el hook propio del proyecto corre lo
  mismo que el del plugin, con las mismas opciones: Prettier al editar; para
  `lint`, que apaga el linter y Stylelint, oxlint con `--type-aware` y
  `--deny-warnings` (o ESLint con `--max-warnings 0`) y Stylelint con
  `--max-warnings 0`; `npm run typecheck`. Si corre menos, el del plugin se
  queda encendido.
- **Por qué:** en el piloto, el hook propio corría oxlint sin las reglas con
  tipos ni `--deny-warnings` y veía 8 de los 11 hallazgos de `npm run lint`:
  apagar el del plugin dejaba pasar los otros 3 hasta el CI.
- **Descartado:** apagar el del plugin siempre que el proyecto tenga un hook que
  lintea, como se proponía desde E-17; comparar los comandos en `detect.mjs`:
  los hooks propios son scripts, y lo que corren no se lee con fiabilidad sin
  ejecutarlos.
- **Consecuencia:** con los dos encendidos, al cerrar bloquean los dos y un
  mismo hallazgo puede salir dos veces. Se acepta: es ruido, no un hueco.

## E-29 · El orden de imports y las citas, después de la deuda

- **Fecha:** 2026-12-17
- **Decisión:** `plugins` e `importOrder` de Prettier, con su dependencia
  (`paquete.formateo` de `detect.mjs`), entran en un commit propio justo antes
  del formateo, no en el de la adopción. La línea base del formato se mide con
  ellos puestos (`npm install --no-save` y las dos claves), y se quitan antes
  del commit de la adopción. Las citas del código fuente a un registro que la
  adopción movió van en su propio commit, después de la deuda.
- **Por qué:** en el piloto Vue, con el orden de imports desde el commit de la
  adopción, el `lint-staged` que ya tenía el proyecto reordenó los imports de 3
  de los 4 archivos del commit de las citas (4 líneas pasaron a 9), de 1 de los
  4 de la deuda de ESLint y de 2 de los 4 de la de Stylelint; el hook de formato
  hacía lo mismo en vivo. `git blame` daba ese reordenado a commits que no se
  pueden ignorar. Repetido en el clon sin las dos claves, el commit de la cita
  cambió sólo su línea; con las claves en su commit y el formateo después, el
  reordenado cayó en el commit de formato, y `git blame --ignore-rev` devolvió
  las líneas a su commit original. El de las citas pasó antes de la deuda por
  suerte: el pre-commit revisa con las reglas nuevas cada archivo que toca.
- **Descartado:** apagar el hook de formato (`comprobaciones.formato`) durante
  la rama, que no frena el pre-commit del proyecto; instalar la dependencia en
  el commit de la adopción: sin las dos claves, knip la da por sin uso
  (comprobado en el clon).
- **Consecuencia:** la rama de la adopción gana dos commits. Sin configuración
  de Prettier, `prettier.config.js` con `semi`, `singleQuote` y `printWidth`
  sí entra en la adopción, para que el hook no formatee con los valores por
  defecto; un archivo que toca un commit de deuda puede cambiar de formato con
  él.

## E-30 · Una unión con un preset no afloja el lint del proyecto

- **Fecha:** 2026-12-17
- **Decisión:** al unir el preset de ESLint, oxlint o Stylelint a una
  configuración propia, una regla que el proyecto tenía encendida no se apaga
  ni baja a aviso. `adopt` guarda `--print-config` de un archivo de cada tipo
  antes y después de unir, y los compara con `skills/adopt/compare-rules.mjs`:
  lo apagado o bajado vuelve a como estaba, y un cambio de opciones lo decide
  la persona.
- **Por qué:** en el piloto Vue la unión aflojó sin avisar. En ESLint,
  `no-unused-vars` ganó el `^_` del preset; la sesión dijo que sólo aflojaba y
  lo unió igual. En Stylelint, el preset apagaba 13 reglas que el proyecto
  cumplía (las de líneas en blanco, `custom-property-pattern`,
  `keyframes-name-pattern`, `color-hex-length`…), y
  `selector-pseudo-class-no-unknown` pasó a aceptar `:deep`, `:slotted` y
  `:global` en la hoja global. Las devolví a mano, comparando `--print-config`
  de antes y de después, y el proyecto siguió en verde.
- **Descartado:** quitar del preset las reglas que apaga, que cambia lo que
  recibe un proyecto nuevo sin un piloto que lo mida; cargar ESLint y Stylelint
  del proyecto dentro del script, que lo ata a sus versiones, cuando con la
  salida de `--print-config` basta Node.
- **Consecuencia:** `--print-config` escribe las regex como `{}`: un patrón que
  cambia (`selector-class-pattern`, los tokens del preset) no se ve y se
  compara a mano. «Opciones» incluye también cambios que aprietan. oxlint no
  aplica sus `overrides` al archivo: el script los compara por sus `files`.
  Una regla que sale apagada puede tener otra que hace lo mismo
  (`scss/selector-class-pattern`) o no actuar en ese archivo; se dice en el
  reporte.

## E-31 · `bemit` puede quedar como contador

- **Fecha:** 2026-12-17
- **Decisión:** si la deuda de `bemit` no cabe en un cambio que se revise de
  una vez, la persona puede dejar `CONFIG.bemit` en `false` y contarla aparte:
  `presets/stylelint.bemit.config.js` arma la misma configuración con `bemit`
  encendido (el preset exporta `CONFIG` y `stylelintConfig`), y
  `npm run lint:styles:bemit`, fuera de `verify`, da su número a
  `TECH-DEBT.md`. Las demás deudas siguen E-25.
- **Por qué:** en el piloto Vue, `bemit` sacó 78 clases sin prefijo en la hoja
  global y 52 anchos en un `@media`. Pagarlo es renombrar clases en hojas y
  plantillas, no corregir lint. Se dejó apagado y contado aparte; para medirlo,
  la sesión convirtió `stylelint.config.js` en una función y añadió una segunda
  configuración, con lo que el archivo dejó de parecerse al preset. Con esa
  forma en el preset, el proyecto sólo cambia `CONFIG.bemit` y copia un archivo
  de diez líneas.
- **Descartado:** pagarla antes de integrar como cualquier otra, que con
  decenas de clases deja la adopción sin integrar; dejarla sin contar, que la
  vuelve invisible; un interruptor por variable de entorno en el script, que no
  se escribe igual en Windows.
- **Consecuencia:** es una excepción a E-25 y la decide la persona en el paso
  10, cuando `adopt` para y pregunta; no la propone por su cuenta.

## E-32 · Los presets aceptan lo que sale de un token y los stubs de prueba

- **Fecha:** 2026-12-17
- **Decisión:** en el preset de Stylelint, `font-size`, `box-shadow` y
  `border-radius` aceptan, además de un token, un `calc()`, `clamp()`, `min()`
  o `max()` que parte de uno (`calc(var(--radius-md) - 2px)`), y el anillo de
  foco vale también con `inset`. En el preset de Vue, en las pruebas
  (`*.spec`, `*.test` y `tests/`) puede haber varios componentes por archivo, y
  sus props no necesitan valor por defecto.
- **Por qué:** en el piloto Vue, 4 de los 20 hallazgos de Stylelint eran de este
  tipo, y la regla que ya tenía el proyecto aceptaba el `clamp`. El radio de una
  pieza anidada (el de fuera menos el relleno) y un tamaño fluido siguen al
  token, y el anillo por dentro es el mismo anillo de foco. Los 8 avisos de
  ESLint en las pruebas eran componentes de mentira para montar el probado.
- **Descartado:** un token por cada valor derivado, que llena `settings` de
  tokens que sólo existen por la aritmética; aceptar cualquier `calc()`, que
  deja pasar `calc(2px + 4px)`.
- **Consecuencia:** basta con que el token aparezca dentro de la función:
  `calc(100px + var(--radius-sm))` también pasa.

## E-33 · El hook de formato no toca lo que no estaba formateado en `HEAD`

- **Fecha:** 2026-12-17
- **Decisión:** `hooks/format.mjs` formatea el archivo editado sólo si su
  versión de `HEAD` ya estaba formateada, o si el archivo es nuevo. Para
  saberlo pasa esa versión por el Prettier del proyecto (`--stdin-filepath`): si
  sale distinta, el archivo se queda como está y el hook sólo comprueba que se
  pueda leer, para que un error de sintaxis siga llegando a Claude. Sin git,
  sin commits o si Prettier falla, formatea como antes.
- **Por qué:** en un repo sin formatear, el hook formateaba entero cada archivo
  que la sesión editaba al pagar la deuda, y `git blame` daba ese formato a un
  commit que no se puede ignorar. Medido con el clon del piloto React, que tenía
  29 archivos sin formatear: repitiendo sus dos commits de deuda sobre el de la
  adopción y pasando cada archivo por el hook, el formato entraba en 5 de 10
  (71 líneas añadidas y 14 quitadas; a un cambio de una línea le sumaba 13),
  igual con el orden de imports encendido que sin él: E-29 no lo cubría. Con
  este hook, en 0 de 10, y un archivo que sí estaba formateado se vuelve a
  formatear.
- **Descartado:** apagar `comprobaciones.formato` hasta el commit de formato:
  depende de que la skill lo vuelva a encender, queda apagado si la persona
  rechaza el formateo, y E-28 reserva ese interruptor para un hook propio que
  corre lo mismo. Preguntar con `--check`: Prettier 3.10 sale con 1 también
  cuando una opción de la configuración es inválida, y el hook se callaría un
  fallo que hoy llega a Claude. Formatear antes de la deuda: un pre-commit que
  ya existía revisa con las reglas nuevas cada archivo que el formateo toca
  (E-25).
- **Consecuencia:** sin commit de formato, lo que no estaba formateado no se
  formatea nunca al editarlo. Un archivo movido cuenta como nuevo y se formatea
  entero. Cada edición cuesta un `git show` y una corrida más de Prettier: el
  hook entero tardó 0,3 s en el clon. Corrige la última consecuencia de E-29:
  un commit de deuda ya no cambia el formato de lo que toca por el hook, y con
  el orden de imports encendido el hook no reordena un archivo que en `HEAD`
  estaba desordenado; las dos claves siguen en su commit por el pre-commit del
  proyecto y por knip. Formatear a mano lo que se toca mete el mismo formato:
  `adopt` lo dice para los commits de deuda, y las plantillas de `CLAUDE.md` y
  `AGENTS.md` piden formatear sólo lo que ya estaba formateado. Un pre-commit
  con `prettier --write` sigue formateando lo que toca (ISSUES → I-1), y un
  hook propio que formatea al editar (E-28) no pasa por esta comprobación.

## E-34 · `git blame` en local lee `.git-blame-ignore-revs` sólo si se le pide

- **Fecha:** 2026-12-18
- **Decisión:** después del commit que crea `.git-blame-ignore-revs`, `adopt`
  propone, con confirmación, poner en el clon
  `git config blame.ignoreRevsFile .git-blame-ignore-revs`, y ese commit añade
  a la sección Git del `CLAUDE.md` la frase de la plantilla que pide lo mismo a
  cada clon, sólo si el archivo existe.
- **Por qué:** GitHub lee el archivo solo, pero `git blame` en local sigue
  dando el commit de formato hasta que alguien pone esa opción, que vive en
  cada clon y no viaja con el repo. Con la opción puesta y sin el archivo,
  `git blame` sale con 128 (`could not open object name list`, probado con git
  2.54), así que no se propone antes de que exista. La ruta es relativa a la
  raíz: desde una subcarpeta `git blame` también salta el commit (probado).
- **Descartado:** ponerla en el script `prepare`, que corre en cada
  `npm install`, también en CI y fuera de un repo git, y cambia la
  configuración de git de quien instala sin que lo pida; ponerla con
  `--global`, que hace fallar `git blame` en cada repo sin el archivo; el
  prefijo `:(optional)` en la ruta, que en git 2.54 evita ese fallo (probado)
  pero del que no encontré en qué versión entró: un git que no lo entienda lo
  lee como nombre de archivo y falla igual.
- **Consecuencia:** quien clona el repo pone la opción a mano, una vez; si no
  lo hace, `git blame` en local da el commit de formato, como antes. Un
  `CLAUDE.md` que ya existía gana una frase en su sección Git.

## E-35 · Con un pre-commit propio que formatea, el formateo va antes de la adopción

- **Fecha:** 2026-12-18
- **Decisión:** si el pre-commit que ya tiene el proyecto formatea con Prettier
  (`proyecto.preCommitFormatea` de `detect.mjs`) y `npx prettier --check .`,
  con el orden de imports puesto, marca archivos, `adopt` hace primero el
  commit del orden de imports (con el `.prettierignore` y, sin configuración
  de Prettier, la de `prettier-style.mjs`), el del formateo y el de su SHA,
  antes de escribir nada de la adopción. Sólo si lo que corre el pre-commit
  estaba en verde; si no, sigue el orden de E-25. `detect.mjs` lo lee del texto
  del hook (`.husky/pre-commit`, el de husky 4 en `package.json` o la
  configuración de lefthook), de los scripts que llama, un nivel, y, si corre
  lint-staged, de su configuración en `package.json`, JSON o YAML. Cuando
  leyendo texto no se sabe (un lint-staged en JS que no lo escribe tal cual,
  lefthook sin una configuración que se encuentre) da `null` y avisa, y
  `adopt` pregunta.
- **Por qué:** un `lint-staged` con `prettier --write` formatea entero cada
  archivo de un commit de deuda (I-1). En el clon del piloto React, con ese
  pre-commit simulado como si fuera del proyecto (el del stack, sin Stylelint,
  que no tenía) y 25 archivos sin formatear, metió 70 líneas añadidas y 13
  quitadas que no eran de la deuda en 5 de sus 10 archivos. En el orden de
  E-35, en ese mismo clon:
  - el commit del orden de imports y el del formateo (33 archivos) pasaron por
    el pre-commit con las reglas de antes, que no les cambió nada, y el de
    formato sólo tocó los archivos que marcaba `--list-different`;
  - la adopción y los dos commits de deuda pasaron por el pre-commit con las
    reglas nuevas, también sin cambios, y los de deuda salieron iguales a los
    originales;
  - con `.git-blame-ignore-revs`, `git blame` devolvió a su commit las 384
    líneas del formateo salvo 5; con el orden de E-25 quedaban también 5.

  El clon del piloto Vue no tenía más formato pendiente que el orden de
  imports, así que no prueba I-1, pero sí que el orden de E-35 pasa un
  `lint-staged` real, que corre `eslint --fix` y `prettier --write`: el orden
  de imports reordenó 153 archivos, con el pre-commit sin cambiar nada en
  ningún commit, y `git blame` devolvió las 253 líneas. E-25 y E-33
  descartaron formatear antes de la deuda porque el pre-commit revisa con las
  reglas nuevas cada archivo que el formateo toca; antes de la adopción esas
  reglas aún no están.

- **Descartado:** quitar `prettier --write` del `lint-staged` del proyecto
  durante la rama y devolverlo en el commit de formato: toca su pre-commit,
  depende de que la skill lo devuelva y se queda quitado si la persona rechaza
  el formateo, como el interruptor que E-33 no quiso apagar. Dejarlo como
  estaba y avisarlo en el reporte. Formatear antes de la adopción en todo
  proyecto: sin un pre-commit que formatee no hace falta, y el orden de E-25
  deja el formateo con la deuda ya pagada. Importar una configuración de
  lint-staged en JS para saber qué corre: ejecuta código del proyecto.
- **Consecuencia:** la rama lleva los mismos commits en otro orden. La frase de
  `blame.ignoreRevsFile` (E-34) entra con la adopción, porque el commit del SHA
  va antes de que `CLAUDE.md` se adopte. Con el lint en rojo en el paso 2 se
  sigue el orden de E-25, y el pre-commit vuelve a formatear lo que tocan los
  commits de deuda (ISSUES → I-6). Sólo se detecta Prettier: un `eslint --fix` con el plugin
  de Prettier, o Biome, no cuentan. Ninguna sesión de `adopt` entera lo ha
  seguido (ISSUES → I-4).

## E-36 · Lo que no se puede formatear todavía, en una lista de `.prettierignore`

- **Fecha:** 2026-12-18
- **Decisión:** lo que la rama de la adopción no formatea va a un bloque al
  final de `.prettierignore` que empieza con `# Sin formatear todavía`, una
  ruta por línea, en el commit de formato, y su número a `TECH-DEBT.md`. Van
  ahí todos los archivos sin formato si la persona no quiere el formateo
  (I-5), y los que el pre-commit no dejaría pasar (I-6): si al formatear ya hay
  un pre-commit que lintea, `adopt` corre antes sobre la lista sus linters, sin
  `--fix`, y aparta los que dan hallazgos. Si el pre-commit aun así rechaza el
  commit, pasa a la lista los archivos que nombra y lo repite; si entra,
  comprueba que no cambió nada (`git write-tree` antes, `git diff --quiet` con
  `HEAD` después) y, si cambió algo, rehace el commit con esos archivos en la
  lista. Un archivo sale de la lista con un commit sólo de formato.
- **Por qué:** sin el formateo, `format:check` quedaba en rojo dentro de
  `verify` y E-25 no dejaba integrar, y el pre-commit del plugin formateaba
  entero cada archivo de cada commit (I-5). Con el lint en rojo, la salida de
  E-35 tampoco servía (I-6). Medido en el clon del piloto Vue, con dos
  hallazgos de prueba en archivos que el formateo toca:
  - el pre-commit del proyecto rechazó el commit de formato antes de la
    adopción, y también el del final, con la deuda pagada: la regla sigue en la
    configuración nueva (E-30), así que ningún orden formatea ese archivo;
  - sin ese archivo, el commit pasó, pero el `eslint --fix` del pre-commit
    cambió un `let` por `const` dentro del commit de formato, que
    `git blame` ignora;
  - con los dos archivos en la lista, el commit (143 archivos) pasó, sólo llevó
    formato y dejó `format:check` en verde; `prettier --write` no toca un
    archivo de la lista aunque reciba su ruta absoluta, como se la pasa
    `lint-staged`, y un commit posterior que tocó uno de ellos no lo formateó
    entero (+2/−1);
  - la recuperación, seguida al pie de la letra: con el archivo que `--fix`
    arregla en la lista, el commit entró, `git diff --quiet` lo marcó, y
    deshacerlo, pasarlo a la lista y repetir dejó un commit sólo de formato
    encima del del orden de imports. Con un rechazo, `HEAD` no se mueve y
    `git diff --quiet` también da 1: un `git reset --soft HEAD~1` ahí habría
    deshecho el commit del orden de imports, por eso el rechazo va aparte.

  El proyecto del piloto Vue ya apartaba así, en su `.prettierignore`, los
  archivos de su backend que aún no pasaban por Prettier.

- **Descartado:** un contador como el de `bemit` (E-31), sacando
  `format:check` de `verify` y `prettier --write` del pre-commit hasta llegar a
  cero: es otra excepción a E-25, justo la que E-25 descartó porque nada frena
  la deuda, y un archivo ya formateado se podría desformatear sin que nada lo
  viera. No dejar rechazar el formateo: con hallazgos de antes, el pre-commit
  no deja formatear esos archivos en ningún orden. Seguir el orden de E-25 con
  el lint en rojo, como decía E-35.
- **Consecuencia:** corrige E-35: con el lint en rojo ya no se vuelve al orden
  de E-25, sólo se apartan los archivos con hallazgos. `verify` queda en verde
  al integrar y la lista sólo crece si alguien edita `.prettierignore`, a la
  vista en el diff. Un archivo de la lista no lo formatea nadie, ni el hook ni
  el pre-commit; el `--fix` de los linters del proyecto sí sigue arreglando lo
  que puede en cualquier commit que lo toque. La cuenta de `TECH-DEBT.md` usa
  `sed` y `grep`, como la de las excepciones de lint. Ninguna sesión de `adopt`
  entera lo ha seguido (ISSUES → I-4).

## E-37 · La estrategia de pruebas, en `docs/TESTING.md`, con una skill que la diagnostica

- **Fecha:** 2026-12-21
- **Decisión:** `templates/docs/TESTING.md` es el documento de estrategia de
  pruebas de Carlos: contexto, un diagnóstico de 16 preguntas (🤖 de la IA, 👤
  de una persona, 🤝 de las dos), decisiones que aprueba una persona, reglas de
  cada prueba, métricas e instrucciones para agentes. `adopt` lo copia con los
  demás registros (paso 7), sin llenarlo, y propone
  `/frontend-standards:test-strategy` (paso 12). La skill sigue su Anexo A:
  propone el contexto con lo que dice el repo, responde las 🤖 con evidencia,
  convierte cada 👤 en preguntas concretas y no toca la sección 4 sin
  aprobación. Lo que cambia con el stack (el linter, la herramienta de cada
  capa) va entre `{{…}}`, como en `CLAUDE.md`.
- **Por qué:** un procedimiento con pasos es una skill. El diagnóstico mide la
  suite, la repite en orden aleatorio y muta código, y eso no cabe en lo que ya
  cuesta una adopción; las 👤 necesitan a la persona, así que el documento no
  se completa al adoptar. Se repite cuando un bug llega a producción o cambia
  el stack. Cambios a su documento: el nombre, en inglés como los demás de
  `docs/` (con la ruta del Anexo A); el linter de 4.2 como hueco (en React es
  oxlint); una nota de que el modo watch es para personas, porque un agente
  nunca usa un modo interactivo (`common/tests.md`); y una línea en blanco
  tras cada grupo de la sección 5: sin ella, una lista que empieza en 5 no
  corta el párrafo anterior y las reglas 5 a 14 se leían como texto corrido.
- **Descartado:** correr el diagnóstico dentro de `adopt`, por el costo y
  porque necesita a la persona. Un archivo de secciones por stack, como
  `CLAUDE.stack.md`: lo que cambia es una palabra en 4.2 y los huecos bastan.
  Llevar la sección 5 a las rules base, o cambiar las rules para que coincidan,
  sin que Carlos decida los cinco puntos de I-7.
- **Consecuencia:** un proyecto adoptado tiene `docs/TESTING.md` en el índice
  de `docs/`. Lo que la sección 5 decía distinto de las rules base lo
  resolvió E-38. Su primera corrida, en el clon del piloto Vue ya
  adoptado (5.51 USD, 12 minutos, sin asesor), respondió las 🤖 con evidencia,
  revirtió sus mutaciones, pidió confirmación para el E2E repetido y Stryker, y
  dejó 18 preguntas en una sola ronda sin tocar código ni la sección 4.

## E-38 · En pruebas manda `docs/TESTING.md`, y la red se simula con MSW

- **Fecha:** 2026-12-21
- **Decisión:** de Carlos, sobre I-7. Si `docs/TESTING.md` y una rule (de la
  base o propia) dicen cosas distintas sobre pruebas, manda `TESTING.md`. Lo
  dicen la rule `common/tests.md`, que se carga al tocar una prueba, la
  plantilla de `CLAUDE.md` junto a la precedencia entre rules, y la cabecera de
  `TESTING.md`. La rule `vue/unit-tests.md` deja de simular el cliente HTTP: la
  red se simula en su límite con MSW y los módulos propios no se simulan, como
  la regla 5 y la rule de React.
- **Por qué:** `TESTING.md` es la estrategia de cada proyecto, con decisiones
  que aprueba una persona; una rule base vale para todos. Con la precedencia,
  el E2E (reglas 10 y 11), el pipeline (4.3) y las pruebas inestables (4.6) los
  decide cada proyecto en su `TESTING.md`, sin reescribir `e2e.md`, el
  `lint-staged` de los stacks ni `ci.yml`.
- **Descartado:** reescribir las rules base, los stacks y el CI para que digan
  lo mismo que la plantilla: la sección 4 se aprueba en cada proyecto, y
  ponerla en la base la impondría sin esa aprobación.
- **Consecuencia:** una prueba de Vue que hoy simula `http` con `vi.mock` pasa
  a contradecir su rule; `/frontend-standards:test-strategy` la encuentra en
  P7. `sync-rules` lleva el cambio a los proyectos.

## E-39 · Un script de lint que ya existe lleva las opciones del hook de cierre

- **Fecha:** 2026-12-22
- **Decisión:** de Carlos, sobre I-10. `detect.mjs` lee los scripts de lint y
  de estilos que el proyecto ya tiene, tramo por tramo (`a && b`), y da en
  `proyecto.opcionesQueFaltan` las opciones con que el hook de cierre corre su
  linter y que les faltan: oxlint con `--type-aware` (si el proyecto tiene o
  instala oxlint-tsgolint) y `--deny-warnings`; ESLint y Stylelint con
  `--max-warnings 0`. Valen también `--max-warnings=0` y, en oxlint,
  `typeAware`, `denyWarnings` o `maxWarnings: 0` en las `options` de su
  configuración. Cada script con faltas sale en `avisos`, y `adopt` (paso 8)
  propone añadirlas, con confirmación; lo que salga con ellas es deuda nueva.
- **Por qué:** un script del paquete no se propone si el proyecto ya tiene uno
  que hace lo mismo, y eso se decidía por el nombre o por la herramienta.
  create-vite 9.4.2 trae `"lint": "oxlint"`: en un proyecto React recién
  creado, `verify` y el CI corrían oxlint sin las reglas que piden tipos y sin
  fallar por un aviso, mientras el hook de cierre, que pasa las dos opciones,
  bloqueaba en la sesión esos mismos hallazgos. Nada lo avisaba, y la línea
  base (paso 10) lo daba por verde.
- **Descartado:** reemplazar el script del proyecto por el del paquete: puede
  llevar rutas u opciones que son suyas. Poner `typeAware` y `denyWarnings` en
  el preset de oxlint: sólo cubre oxlint, no llega a un proyecto con
  configuración propia, y el pre-commit, que hoy corre oxlint sin
  `--type-aware`, pasaría a correr las reglas con tipos. E-28 descartó leer en
  `detect.mjs` lo que corren los hooks propios, que son programas; un script de
  `package.json` es una línea de comando y sí se lee.
- **Consecuencia:** un script que sólo llama a otros (`npm run lint:js`) no se
  mira: se mira el que corre el linter. Un linter que se llama desde un
  programa propio (`node scripts/lint.mjs`) no se ve. Las opciones de
  `detect.mjs` y las de `hooks/verify.mjs` se mantienen a mano: si cambian las
  del hook, cambian las dos. Un proyecto React que lintea con ESLint no corre
  el preset de oxlint en ningún script (ISSUES → I-13).

## E-40 · Un repo sin commits empieza con el commit de lo que dejó el generador

- **Fecha:** 2026-12-22
- **Decisión:** sobre I-12. El paso 1 de `adopt` lo ve con
  `git rev-parse --verify -q HEAD`; `detect.mjs` lo da en `proyecto.git`
  (`sin-repo`, `sin-commits` o `con-commits`) y, sin commits, lo avisa, por si
  corre antes. Entonces, antes de escribir nada de la adopción, `adopt`
  propone un primer commit en la rama
  principal con lo que dejó el generador, tal cual, tras enseñar lo que entra
  y comprobar que el `.gitignore` deja fuera `node_modules`, la salida del
  build y los `.env`. Desde ahí sigue el orden de siempre (E-25): la rama corta
  sale de ese commit. La configuración del linter que dejó el generador se
  reemplaza por el preset, con confirmación y sin aflojar (E-30), en vez de
  proponer las reglas del preset una por una: el paso 1 recuerda que el repo
  empezó sin commits, porque después del commit base `detect.mjs` ya no lo ve.
- **Por qué:** sin `HEAD`, el árbol nunca sale limpio, `git switch -c` le
  cambia el nombre a la rama sin commits en vez de sacar otra de ella, y la
  recuperación del commit 5 (`git restore --source=HEAD`,
  `git reset --soft HEAD~1`, `git diff --quiet <árbol> HEAD`) sale con 128.
  Con el commit base, en una copia de la plantilla react-ts de create-vite
  9.4.2, los cuatro comandos salieron con 0 y `main` siguió en su sitio. La
  configuración de oxlint de esa plantilla trae dos reglas, y el preset ya
  tiene las dos (una, más estricta).
- **Descartado:** lo que proponía I-12, dos commits en la rama principal (el
  generador y la adopción entera, con el pre-commit y el formato): la
  plantilla ya trae deuda con los presets (con oxlint, un error y un aviso en
  `App.tsx`; con Stylelint, 48 hallazgos en `index.css` y `App.css`, con
  `CONFIG.bemit` apagado como lo da `detect.mjs`), y meterla
  en el commit de la adopción va contra E-25 o deja `verify` en rojo. Hacer el
  commit base sin confirmación: decide qué entra en el historial.
- **Consecuencia:** si la plantilla ya cumple el formato, no hay commit 5 ni
  `.git-blame-ignore-revs`: en la de Vite, con el estilo que saca
  `prettier-style.mjs`, no cambia ninguno de sus 13 archivos (sin contar el
  orden de imports, que va en su commit). El `.gitignore` de Vite no deja fuera
  `.env`, sólo `*.local`: `adopt` lo dice antes del commit base. No se ha
  visto en una sesión de `adopt` (ISSUES → I-14).

## E-41 · Un proyecto React que lintea con ESLint pasa a oxlint, y ESLint sólo queda para lo que no tiene par

- **Fecha:** 2026-12-22
- **Decisión:** de Carlos, sobre I-13. `detect.mjs` da `proyecto.linterAjeno`
  cuando ningún script de lint corre el linter del stack o, sin script de
  lint, cuando el proyecto tiene la configuración de otro linter (el hook de
  cierre corre todo linter con configuración): el linter, sus scripts, el
  comando de lint del stack y, de ESLint a oxlint, el `puente`
  (eslint-plugin-oxlint en la versión de oxlint del paquete); lo avisa.
  `adopt` (paso 8) lo decide antes que nada del lint: propone pasar a oxlint y
  mide con `eslint-coverage.mjs` qué reglas del ESLint del proyecto cubre el
  preset (`cubiertas`), cuáles tienen par en oxlint y el preset no enciende
  (`conPar`) y cuáles no tienen par (`sinPar`). Las de `conPar` se
  encienden en `.oxlintrc.json` con sus opciones; las de `sinPar` las decide
  la persona. Si no queda ninguna, ESLint sale entero. Si queda alguna, la
  configuración de ESLint del proyecto no se reescribe: lleva el puente al
  final y apaga las de `sinPar` que se dejaron, y ESLint va en `lint:eslint`,
  en `verify` después de `lint` y en el `lint-staged`. Si la persona no
  quiere pasar, el proyecto se queda con su ESLint y no recibe nada de oxlint
  (ni su configuración, ni sus dependencias, ni sus permisos ni su línea del
  `lint-staged`).
- **Por qué:** con los dos linters enteros, el hook de cierre corre oxlint y
  `verify` y el CI, ESLint: la sesión y el CI revisan cosas distintas, y el
  mismo hallazgo sale dos veces con nombres distintos. El stack React está
  hecho para oxlint (preset, reglas que piden tipos, pre-commit, hook y
  E-39). Medido con la configuración de ESLint de la plantilla `react-ts` de
  create-vite 9.0.0, la última que la traía (desde 9.1.0 trae oxlint):
  `@eslint/js`, typescript-eslint, `react-hooks` 7 y `react-refresh`. De 84
  reglas encendidas, el preset cubre 64, 16 tienen par en oxlint
  (`prefer-const`, `no-var`, `no-empty`, `typescript/ban-ts-comment`…) y 4
  no lo tienen (`no-octal`, que el modo estricto ya prohíbe, y tres de React
  Compiler en `react-hooks`). Con las 16 encendidas, oxlint 1.98.0 pasó y la
  configuración del proyecto con el puente al final corrió en ESLint
  exactamente esas 4. Con `recommendedTypeChecked`, de 107, el preset cubre
  78 y quedan las mismas 4 sin par.
- **Descartado:** dejar los dos linters enteros, por lo de arriba.
  `@oxlint/migrate` 1.98.0: con esa misma configuración dejó fuera
  `prefer-const`, `no-var`, `prefer-rest-params` y `prefer-spread` sin
  listarlas entre las que no pudo pasar (sólo avisó de que no admite los
  `files` anidados con que typescript-eslint las declara), y `--merge` no lee
  el preset porque lleva comentarios; `eslint-coverage.mjs` parte de la
  configuración que ESLint ya resolvió para cada archivo. Los `jsPlugins` de
  oxlint para correr reglas de ESLint: siguen en alfa y fuera de semver.
  Encender las 16 en el preset: es otra decisión, que cambia el preset para
  todos los proyectos.
- **Consecuencia:** el puente sigue a oxlint (su peer es `~` la versión de
  oxlint): si sube oxlint, sube con él, y una prueba lo exige al del repo. Sin
  `{ typeAware: true }`, el puente deja encendidas en ESLint las reglas que
  piden tipos aunque oxlint las corra: con `recommendedTypeChecked` eran 14
  de más. `eslint-coverage.mjs` no ve tres cosas, y `adopt` las dice: no
  compara las opciones de las reglas cubiertas (las que el proyecto escribe
  con opciones se comparan a mano con el preset), las reglas `nursery` de
  oxlint salen en `sinPar` (`no-undef`, encendida en oxlint, siguió ahí) y
  sólo lee `eslint.config.*` de ESLint 9: con un `.eslintrc` sale con 2. Si un
  script de lint corre el linter del stack y el proyecto tiene además la
  configuración de otro sin script, no hay `linterAjeno`, y el hook de cierre
  corre los dos (ISSUES → I-16). Al revés (un proyecto Vue que lintea con
  oxlint) `detect.mjs` lo avisa, pero no hay camino medido (ISSUES → I-15).
  No se ha visto en una sesión de `adopt` (ISSUES → I-16).

## E-42 · El preset de React enciende las recomendadas de ESLint que oxlint deja fuera de `correctness`

- **Fecha:** 2026-12-22
- **Decisión:** de Carlos, sobre lo que E-41 dejó aparte. El preset de oxlint
  de React enciende, con sus opciones por defecto, las 16 reglas que
  recomiendan @eslint/js, typescript-eslint y `react-hooks` (la configuración
  de ESLint de create-vite 9.0.0) y que oxlint deja en categorías apagadas:
  `no-array-constructor`, `no-case-declarations`, `no-empty`,
  `no-fallthrough`, `no-prototype-builtins`, `no-regex-spaces`, `no-var`,
  `prefer-const`, `prefer-rest-params`, `prefer-spread`,
  `typescript/ban-ts-comment`, `typescript/no-empty-object-type`,
  `typescript/no-namespace`, `typescript/no-require-imports`,
  `typescript/no-unsafe-function-type` y `react/unsupported-syntax`. Cada una
  lleva su caso en el proyecto de prueba.
- **Por qué:** un proyecto que pasa de ESLint a oxlint (E-41) tenía que
  encenderlas a mano para no aflojar (E-30), y un proyecto nuevo con el preset
  no las tenía, aunque son lo que el ecosistema da por bueno. No traen deuda:
  sacan 0 hallazgos en las plantillas `react-ts` de create-vite 9.0.0 y
  9.4.2, en un proyecto React personal de 10 archivos y en otro de 142. Las
  opciones por defecto de oxlint coinciden con las de ESLint en lo probado
  (`@ts-expect-error` sin descripción, `catch` vacío, desestructuración en
  `prefer-const` y el comentario `falls through`).
- **Descartado:** encender las categorías enteras donde están (`pedantic`,
  `restriction` y `style`): traen 522 reglas por estas 16. Copiarles las
  opciones que da ESLint: son las de por defecto.
- **Consecuencia:** con la configuración de create-vite 9.0.0,
  `eslint-coverage.mjs` ya no da nada en `conPar` (80 cubiertas), y E-41 queda
  en decidir las 4 sin par. Un proyecto que ya copió el preset no las recibe
  solo: hay que volver a correr `adopt` (ISSUES → I-17).
  `react/unsupported-syntax`, en lo probado, salta con `eval` en un componente
  de un `.tsx` y no en un hook de un `.ts`; `no-eval`, que el preset ya traía,
  ve los dos.

## E-43 · Si la integración reescribe los SHA, el formateo va en su propio PR y su SHA se lee de la rama de integración

- **Fecha:** 2026-12-22
- **Decisión:** de Carlos, sobre I-18. El SHA que va a `.git-blame-ignore-revs`
  se lee de la rama de integración después de integrar, nunca de la rama
  corta. `adopt` averigua en el paso 1 la rama de integración (no siempre es
  `main`) y en el paso 2 confirma con la persona cómo se integra en ella:
  `detect.mjs --rama origin/<rama>` da `proyecto.integracion`, que cuenta en
  sus últimos 40 commits de primer padre los merges, los PR aplastados de
  GitHub (`asunto (#n)`) y los demás, y propone el método que pase de la
  mitad; un rebase no deja rastro. Con merge o con commits directos, nada
  cambia. Con squash o con rebase, la adopción va en dos PR: el primero, sólo
  el orden de imports y el formateo, va antes que nada de la adopción, aunque
  el pre-commit no formatee; `adopt` para al abrirlo y se vuelve a correr
  cuando está integrado. El segundo lleva la adopción, la deuda, las citas,
  el SHA del primero (de `gh pr view --json mergeCommit`, o preguntado: con
  squash, el único commit; con rebase, el último, que es el de formato) y el
  pre-commit nuevo. Al integrarlo, la adopción y la deuda quedan en un solo
  commit; el PR los conserva por separado para revisarlos. `detect.mjs` da en
  `proyecto.ignoreRevs.fuera` los SHA del archivo que no están en la rama, y
  `adopt` lo comprueba antes de abrir el segundo PR; el CI, no.
- **Por qué:** con squash, el commit de formato de la rama corta no llega a la
  de integración, y `git blame` no avisa: con un SHA completo que no está en la
  historia sale con 0 (git 2.54) y sigue dando el formato al commit del squash,
  que es lo que hacía el orden de E-25 en un repo así. Probado en un repo de
  prueba con `git merge --squash`: con el SHA de la rama, `git blame` da las
  líneas al squash; con el del squash leído de la rama de integración, a su
  commit original. En el primer proyecto real que integra con squash, el PR de
  formato (47 archivos) entró como un commit; sin contar el lockfile,
  `git blame` le daba 67 líneas y, ignorándolo, 3, que sí son suyas. Tiene un
  costo: la configuración que entró con el formateo (el plugin y `importOrder`
  en la de Prettier, su dependencia en `package.json` y un comentario de
  `.prettierignore`) pasa, al ignorarlo, a commits anteriores que no la
  escribieron. Con merge o con rebase, su commit (E-29) queda aparte y no se
  ignora; con squash, `git log` la sigue encontrando, `git blame` no. Los
  ajustes del repo en GitHub no dicen el método (ese permitía los tres); su
  historia sí: de los 39 commits de primer padre de la rama de integración, 33
  eran PR aplastados, 1 merge y 5 directos. El formateo va primero en los dos
  casos porque antes de la adopción el pre-commit aún corre las reglas de antes
  (E-35), y lo que sus linters marcan va a la lista de pendientes (E-36).
- **Descartado:** un PR propio para la configuración del orden de imports, para
  que `git blame` no la pierda: uno más por unas cuantas líneas que `git log`
  encuentra. El orden de E-25 en tres PR (adopción y deuda, formateo, y el SHA):
  uno más, para el mismo resultado. Un PR de deuda antes de la adopción, para
  que no se junten al aplastar: más PR, y la deuda medida con reglas que aún no
  están en la rama; un PR con sólo la adopción entraría en rojo. Leer el método
  de los ajustes del repo con `gh api`: no lo dicen si permiten más de uno, y
  `detect.mjs` no usa la red. Comprobar en el CI que los SHA estén en la rama:
  un checkout de un solo commit los daría por fuera salvo con `fetch-depth: 0`.
- **Consecuencia:** con squash o con rebase, `adopt` se corre en dos veces, y el
  primer PR se rehace sobre la rama al día si esta se mueve antes de integrarlo.
  La sección Git del `CLAUDE.md` dice cómo se integra, y `ship` lo lee: con
  squash, el título del PR es el asunto del commit. Un archivo que sale de la
  lista de pendientes va en su propio PR, y su SHA, en el siguiente. Sin
  `--rama`, `detect.mjs` mira la rama que sigue la actual o, sin ella, `HEAD`:
  en la rama corta, `proyecto.ignoreRevs.fuera` sólo vale con `--rama`, porque
  la rama corta tiene sus propios SHA.

## E-44 · El registro de decisiones lo nombra el `CLAUDE.md` del proyecto

- **Fecha:** 2026-12-22
- **Decisión:** de Carlos, sobre I-19. Las rules, las skills y las plantillas
  hablan del registro de decisiones del proyecto, y su `CLAUDE.md` dice cuál
  es: un ADR por decisión en su carpeta, o `DECISIONS.md` con entradas
  `D-<n>`, que es el que vale si no nombra ninguno. Con un registro que ya
  existe, `adopt` lo deja como está: no crea `DECISIONS.md`, anota la
  adopción como una entrada nueva de ese registro y lo nombra en `CLAUDE.md` y
  en `docs/README.md`. Cada entrada nueva, en cualquier formato, lleva la
  fecha, lo decidido, el porqué y lo descartado, con los encabezados del
  registro; las que ya había no se reescriben. Un ADR se cita por su número
  («ADR 0007»).
- **Por qué:** dos rules base (`docs.md` y `react-state.md`), que el proyecto
  no edita, y `sync-rules` mandaban a `docs/DECISIONS.md`, que un proyecto
  con ADR no tiene. En el primer proyecto real, sus 11 ADR se citaban por su
  número en 9 archivos de `src/`, en el `CLAUDE.md`, en sus rules propias y
  en el README, y varios citaban los del backend, que lleva el mismo formato:
  la rule empujaba a moverlos y a cambiar esas citas, y esa adopción los movió.
  El `CLAUDE.md` siempre está en contexto cuando salta una rule y ya decía
  adónde van las decisiones; es lo que el plugin hace con lo que cambia de un
  proyecto a otro. Lo descartado se pide en los dos formatos porque es lo que
  evita volver a discutir una decisión, y el ADR que se miró (Estado,
  Contexto, Decisión y Consecuencias) no tenía dónde ponerlo.
- **Descartado:** una clave en `standard.json` con la ruta: ningún script la
  lee (sólo la nombran rules, skills y plantillas), así que cada rule tendría
  que mandar a abrir ese archivo, y el `CLAUDE.md` tendría que decirlo igual
  para las personas. Los ADR como excepción de E-24, citada en el `CLAUDE.md`:
  las dos rules base seguirían mandando en cada sesión a un archivo que no
  existe, y cada proyecto con ADR repetiría la excepción, anotada en el mismo
  registro que está en duda. Proponer moverlos a `DECISIONS.md`: rompe citas
  y la convención que el proyecto comparte con otros repos. Que `detect.mjs`
  busque carpetas de ADR por su nombre: adivinaría nombres, y en el paso 7
  basta con mirar y preguntar.
- **Consecuencia:** las rules cambiadas llegan a los proyectos adoptados con
  `sync-rules`. Un proyecto que ya movió sus ADR a `DECISIONS.md` no tiene
  que deshacerlo. Sólo cubre las decisiones: `TECH-DEBT.md`, `ISSUES.md` y
  `CHANGELOG.md` siguen fijos. Una carpeta de ADR con nombre en español choca
  con «nombres de archivo en inglés» de `docs.md`: es una diferencia del
  proyecto (E-24).

## E-45 · Un componente toma su familia de letra por su token

- **Fecha:** 2026-12-22
- **Decisión:** de Carlos, sobre el cuarto punto de I-22. Las familias son
  tokens por su rol (`--font-display`, `--font-body`). La hoja de tipografía
  se las da a las etiquetas, y sólo a ellas; un componente que no hereda la
  suya la toma en sus propios estilos con `font-family: var(--font-<rol>)`,
  como ya hacía con el tamaño. Fuera de esa hoja, Stylelint rechaza la familia
  por su nombre, un token de tamaño usado como familia (`--font-size-*`
  empieza igual que `--font-`) y el atajo `font`, que reinicia el tamaño y
  el interlineado. La hoja de tipografía no cambia: sigue admitiendo el
  atajo y las familias por su nombre. `CONFIG.fontFamily` da el prefijo.
- **Por qué:** la rule `type` prohibía `font-family` en todo componente, y
  un componente con la letra de títulos sin ser un título no tenía salida. En
  el primer proyecto real, tres piezas así (la marca, una frase y un importe)
  declararon su familia en la hoja de tipografía, dentro de `:where()`:
  pasaba Stylelint, pero la capa `elements` llevaba clases y cada bloque
  quedaba repartido entre dos parciales, contra `itcss.md`. Con el token, la
  familia sigue saliendo de un solo sitio, `settings`, y cada bloque queda en
  su parcial. Los dos proyectos reales ya nombran así sus familias.
- **Descartado:** una utilidad por familia (`u-font-display`): es otra hoja
  con familias y lleva el rol al marcado, y la utilidad gana a todo lo
  demás. Dejar en la rule la salida de `:where()` en la hoja de tipografía:
  pone clases en `elements` y reparte un bloque entre dos parciales. Un token
  con respaldo (`var(--font-display, serif)`): el respaldo es una familia por
  su nombre, y va en el token.
- **Consecuencia:** un proyecto que copió el preset no recibe el cambio solo
  (I-17): lo trae a mano, y mueve a cada parcial la familia que haya puesto en
  la hoja de tipografía. Un proyecto cuyo prefijo de familias no es `--font-` lo
  pone en `CONFIG.fontFamily`. En un token, el nombre de la familia va entre
  comillas (`'Inter', sans-serif`): sin ellas, Stylelint pide minúsculas
  (`value-keyword-case`), que en `font-family` no pide. Una hoja de tipografía
  que nombra sus familias sin tokens sigue en verde: el token es lo que pide un
  componente, no esa hoja. Nada impide aún poner clases en ella; E-45 quita el
  motivo, no el camino.

## E-46 · `api` y `lib` prohíben por lo que admiten, no por una lista de vetos

- **Fecha:** 2026-12-29
- **Decisión:** en el preset de oxlint, `src/api/` veta todo `@/` salvo `api`,
  `lib` y `types` (patrones negados en `group`), y `src/lib/` tiene su propio
  override, que veta también React y sus librerías.
- **Por qué:** la rule `react-structure` dice que lo compartido no importa
  funcionalidades y que oxlint lo hace cumplir, pero el patrón de `api` sólo
  vetaba `app` y `ui`: en un proyecto real, un import de `@/catalog` desde `api`
  pasaba. Una lista de vetos hay que ampliarla con cada funcionalidad, y nadie
  se entera si se olvida. «Sin React» en `lib` tampoco lo revisaba nada.
- **Descartado:** pedir a `adopt` que añada cada funcionalidad al patrón de
  `api`: es el mismo olvido. Llevar los patrones negados a las funcionalidades:
  vetarían los imports `@/` dentro de la propia.
- **Consecuencia:** si los tipos del contrato no están en `types/`, su carpeta
  va en la lista de `api`. Un proyecto que copió el preset lo trae a mano
  (I-17).

## E-47 · Las rules de formularios y de datos llegan si el código los tiene

- **Fecha:** 2026-12-29
- **Decisión:** de Carlos. `forms.md` sale de `ux` y pasa al conjunto `forms`;
  `react-data.md` sale de `react` y pasa a `react-data`. `usage.mjs` lee el
  código (sin pruebas, comentarios ni lo generado) y dice si hay formularios y
  si se piden datos; `react-forms` pide además su librería. Una librería
  instalada y sin uso no cuenta, y se avisa. El backend es `true` si está en el
  repo, `false` si no se piden datos y `null` si se piden y no se ve de dónde:
  entonces `adopt` pregunta. `AGENTS.md` lleva bloques `{{si <clave>}}` que
  `adopt` deja o quita con esas claves. `sync-rules` dice adónde fue una rule
  que cambió de conjunto.
- **Por qué:** en el primer proyecto React sin backend ni formularios,
  `AGENTS.md` llegó tal cual, con reglas de Windows, de un backend y de una
  carpeta `types/` que no existían, y las rules de formularios cargaban en cada
  componente. La dependencia no basta: ahí React Hook Form estaba instalado y
  sin uso. Cambia lo descartado en E-23: `react-data` depende de que se pidan
  datos, no de TanStack Query, así que el cliente HTTP sigue cubierto.
- **Descartado:** decidir solo si hay backend: un `fetch` a un JSON estático y
  otro a la API del equipo son iguales en el código. Un conjunto `backend`:
  ninguna rule es sólo de eso. Sacar `services.md` de `vue`: sólo carga en las
  carpetas de servicios y consultas, que sin datos no existen.
- **Consecuencia:** el conjunto falta justo cuando se escribe el primer
  formulario. Por eso el `CLAUDE.md` dice cuáles faltan y manda correr
  `sync-rules` antes. En un proyecto ya adoptado, `forms.md` y `react-data.md`
  salen como sobrantes hasta que declara sus conjuntos.

## E-48 · El diagnóstico de las pruebas, aparte de la estrategia

- **Fecha:** 2026-12-29
- **Decisión:** las 16 preguntas y los anexos pasan, sin reescribirlos, a
  `docs/TESTING-DIAGNOSIS.md`, con la fecha en que se midió. `TESTING.md` se
  queda con el contexto, las decisiones, las reglas y las métricas, con los
  mismos números de sección, y ya no cuenta las pruebas. `test-strategy` llena
  los dos y propone partir un `TESTING.md` que lleve los dos juntos.
- **Por qué:** un agente lo lee entero antes de cada prueba, y más de la mitad
  era el cuestionario. Sus números envejecen: en un proyecto decía 57 pruebas en
  un sitio y 6 archivos en otro, con 58 en 11. Cambia parte de E-37.
- **Descartado:** borrar el diagnóstico al aprobar las decisiones: son su porqué.
  Renumerar las secciones: hay proyectos que ya las citan.

## E-49 · Una rule de pantalla, tarjeta o formulario no carga en todo componente

- **Fecha:** 2026-12-29
- **Decisión:** `pages`, `cards`, `forms` y `react-data` cargan por el nombre del
  archivo (`*Page`, `*Card`, `*Form`…) o su carpeta (`pages/`, `views/`), y
  `motion`, en estilos y en componentes que los llevan dentro. Lo que vale para
  cualquier componente (`access`, `buttons`, `color`, `kit`, `states`, `type`,
  `voice`) sigue en todos.
- **Por qué:** editar una tarjeta cargaba 20 rules y unos 37 000 caracteres,
  con las de formularios y páginas incluidas. Lo que no viene al caso gasta
  contexto y tapa lo que sí.
- **Descartado:** acotar también las demás: un botón o un color pueden estar en
  cualquier componente, y una rule que no carga no avisa.
- **Consecuencia:** un formulario en un componente cuyo nombre no lo dice
  (`Checkout.tsx`) no carga `forms.md`. El nombre del archivo pesa más.
