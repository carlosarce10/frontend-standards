# frontend-standards

Mi método de frontend (UI/UX, estructura del código y lint), empaquetado como
plugin de Claude Code para usarlo en cualquier proyecto personal. El plugin trae el estándar `.claude/`,
las reglas, las skills que las aplican y unos hooks que las hacen cumplir. Cada
proyecto pone encima su contexto (`PRODUCT.md`) y su piel (`DESIGN.md`).

## Qué trae

| Pieza          | Qué es                                                                                                                                                                                                |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Rules**      | 34 rules con `paths` en doce conjuntos: `common`, `ux`, `forms`, `bemit`, `typescript`, `playwright`, `vue`, `vuetify`, `react`, `react-data`, `react-forms` y `react-aria`                           |
| **Skills**     | `adopt`, `sync-rules`, `product`, `skin`, `test-strategy`, `card-levels`, `review-screen` y `ship`                                                                                                    |
| **Hooks**      | Prettier al archivo editado, si es nuevo o ya estaba formateado, y, antes de terminar cada respuesta, lint y typecheck de lo editado                                                                  |
| **Stacks**     | `vue` y `react`: lo que depende del framework (conjuntos, linter, scripts y secciones de `CLAUDE.md`)                                                                                                 |
| **Presets**    | `stylelint.config.js` (y `stylelint.bemit.config.js` para contar `bemit` aparte), `prettier.imports.js` (orden de imports) y `knip.json` para todo stack; ESLint en Vue y oxlint en React (`stacks/`) |
| **Plantillas** | `CLAUDE.md`, `AGENTS.md`, `PRODUCT.md`, `DESIGN.md`, la rule de piel, `settings.json`, registros de `docs/` y CI                                                                                      |

## El estándar `.claude/` de un proyecto

```
proyecto/
├── CLAUDE.md                 # 200 líneas o menos, siete secciones
├── CLAUDE.local.md           # opcional y personal (git-ignored)
├── AGENTS.md                 # para Codex y similares: remite a CLAUDE.md y a las rules
├── PRODUCT.md, DESIGN.md     # contexto de uso y piel
├── docs/                     # README, DECISIONS, TECH-DEBT, ISSUES, CHANGELOG, TESTING y su diagnóstico
└── .claude/
    ├── settings.json         # permisos, atribución y el plugin
    ├── settings.local.json   # personal (git-ignored)
    ├── standard.json         # { "estandar", "version", "reglas": [conjuntos] }
    └── rules/                # rules con paths
```

Cada rule declara en su cabecera de dónde viene:

```markdown
---
# conjunto: ux · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/*.{vue,tsx,jsx,svelte}'
---
```

Las propias de un proyecto llevan
`# conjunto: project · propia de <proyecto>; se cambia aquí`, y `sync-rules`
nunca las toca.

## Stacks

El núcleo (rules, skills, hooks, plantillas y los presets de Stylelint y de
orden de imports) no depende
de ningún framework. Lo que sí depende de uno vive en `stacks/<stack>/`, y `adopt`
corre `detect.mjs` para saber qué stack es el proyecto, qué conjuntos lleva y
qué tiene ya (si el repo tiene commits, linters, gestor de hooks de git, los
nombres de sus scripts, las opciones que les faltan a los de lint, si lintean
con otro linter que el del stack y cómo se integra en su rama). En
un proyecto sin Prettier, `prettier-style.mjs` saca su configuración del estilo
que ya tiene el código (E-27), y en uno React que lintea con ESLint,
`eslint-coverage.mjs` mide qué reglas suyas cubre el preset de oxlint (E-41).

| Stack   | Se reconoce por | Conjuntos que añade                                                                    | Linter             |
| ------- | --------------- | -------------------------------------------------------------------------------------- | ------------------ |
| `vue`   | `vue`           | `vue`, y `vuetify` si está                                                             | ESLint, con preset |
| `react` | `react`         | `react`; `react-data` si pide datos; `react-forms` y `react-aria` si usa sus librerías | oxlint, con preset |

Todo proyecto lleva además `common` y `ux`; `forms` si su código tiene
formularios (E-47); `bemit` si usa Sass, `typescript`
si usa TypeScript y `playwright` si tiene `@playwright/test`.

## Instalar

Siempre por proyecto, desde su raíz. Sin `--scope`, `claude plugin install`
lo instala para el usuario, y los hooks correrían en todos los repos de la
máquina. `project` lo deja en el `.claude/settings.json` del repo, para quien lo
clone; `local`, sólo para ti.

Desde GitHub:

```bash
claude plugin marketplace add carlosarce10/frontend-standards
claude plugin install frontend-standards@frontend-standards --scope project
```

Así, un proyecto sólo recibe cambios cuando sube el `version` de `plugin.json`.

Desde un clon en disco, para trabajar en el plugin (los cambios se ven sin
reinstalar):

```bash
claude plugin marketplace add /ruta/al/clon/frontend-standards
claude plugin install frontend-standards@frontend-standards --scope local
```

Los hooks sólo actúan en repos cuyo `.claude/standard.json` dice
`"estandar": "frontend-standards"`. En cualquier otro, incluido uno que siga
otro estándar con el mismo archivo, no hacen nada aunque el plugin esté
instalado; `sync-rules` también se niega. Necesitan `node` 22 o
posterior en el `PATH`, y usan el Prettier, el oxlint o el ESLint, el Stylelint
y el script `typecheck` de cada proyecto; lo que un proyecto no tenga instalado
o configurado, se salta. El hook de formato deja como está un archivo que en
`HEAD` no estaba formateado, para no meter ese formato en el commit de quien
edita una línea (E-33); lo sabe con `git`, y sin él formatea siempre. El hook
de cierre tiene un solo plazo para todo: lo que no cabe no bloquea, se avisa y
queda para el CI. Un proyecto con hooks propios que corren lo mismo, con las
mismas opciones, apaga los del plugin con
`"comprobaciones"` en su `standard.json` (`formato`, `lint` o `typecheck` en
`false`); si los suyos corren menos, los del plugin se quedan (E-28).

## Usarlo en un proyecto

1. En la raíz del proyecto, `/frontend-standards:adopt`. Crea el estándar `.claude/`,
   propone cambios al `CLAUDE.md` si ya existe, monta los registros de `docs/` y
   el lint, trae las rules y mide la deuda de partida.
2. `/frontend-standards:product`: quién usa la app, dónde y con qué, y las restricciones
   que salen de ahí.
3. `/frontend-standards:skin`: colores por rol en los dos temas, tipografía, radios y
   contraste comprobado.
4. `/frontend-standards:test-strategy`: el diagnóstico de las pruebas, con
   evidencia, y las preguntas que sólo puede contestar una persona. Se repite
   cuando un bug llega a producción o cambia el stack.
5. En el día a día, las rules se cargan solas al tocar archivos, `card-levels` y
   `review-screen` se usan al diseñar y al revisar, y `ship` cierra cada cambio.
6. Cuando el plugin cambie, `/frontend-standards:sync-rules` en cada proyecto.

## Cómo está hecho

- **Las rules hablan de roles, no de marcas.** «La acción principal», «la cifra
  que más importa». Cada proyecto liga los roles a sus tokens en su piel.
- **Se copian, no se enlazan.** Un plugin no carga rules por sí mismo, y un
  enlace a una rule fuera del repo pide aprobación y pierde su `paths`.
- **Lo que una herramienta puede verificar no se deja en prosa.** Los presets de
  lint rechazan el color fuera de los tokens, los tamaños de letra sueltos, las
  sombras y los radios a mano, la forma incorrecta de un componente, los
  imports entre módulos, los barriles y la consola. Prettier ordena los
  imports.

Las decisiones de diseño del plugin están en
[`docs/DECISIONS.md`](docs/DECISIONS.md).

## Desarrollo

```bash
npm install       # dependencias para probar los presets de lint
npm test          # sync, hooks, contraste, estructura y presets
npm run validate  # claude plugin validate del marketplace y del plugin
```

Las reglas para cambiar el plugin están en [`CLAUDE.md`](CLAUDE.md).
