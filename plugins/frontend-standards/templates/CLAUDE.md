# {{Nombre del proyecto}}

{{Qué es, para quién y dónde se usa, en una o dos frases. Quién lo usa y en qué
condiciones está en `PRODUCT.md`; cómo se ve, en `DESIGN.md`.}} **Nombres:**
{{el nombre visible sale de `src/config/env.ts`, nunca escrito a mano}}.

## Stack

Versiones en `package.json`; Node, en `.nvmrc`. {{Vue 3 con
`<script setup lang="ts">` y TypeScript en todo el código; Pinia y Pinia
Colada para la caché; Vue Router; Vite; ESLint, Prettier y Stylelint; Vitest y
Playwright.}} **Vuetify es la única librería de componentes**, y los formularios
se validan con sus `:rules`, sin librería aparte.

## Comandos

```bash
npm run dev           # servidor de desarrollo
npm run build         # build de producción: NO valida tipos
npm run typecheck     # tipos, con techo de 0 errores
npm run lint          # ESLint sin avisos
npm run lint:styles   # Stylelint sin avisos
npm run test          # pruebas unitarias, una vez
npm run test:e2e      # compila y corre Playwright: cada ruta en los dos temas
npm run format        # Prettier sobre todo el repo: no lo corras
npm run verify        # formato, lint, estilos, tipos, unitarias, build y E2E: lo mismo que el CI
```

Formatea sólo lo que tocaste: `npx prettier --write <archivo>…`.

### Antes de dar por terminado un cambio

1. `npm run verify` en verde. Es lo mismo que el CI.
2. Ningún contador de `docs/TECH-DEBT.md` sube. Los techos del CI nunca se suben
   para que algo pase.
3. La pantalla, mirada en un navegador en los dos temas y al ancho más angosto
   de `PRODUCT.md` (skill `/frontend-standards:review-screen`). jsdom no tiene `<canvas>`:
   las gráficas se verifican en un navegador real.
4. Un bug arreglado lleva una prueba que falla sin el arreglo, comprobado
   quitando el arreglo.

## Estructura

```
src/
├── modules/       # un módulo por carpeta (pages/, components/, services/, queries/, stores/, types/)
├── shared/        # componentes, composables y servicios que usan dos módulos o más
├── core/          # configuración, stores de toda la app, utilidades sin estado y tipos
├── plugins/       # vuetify.ts (tema y defaults: el único archivo con color) y http.ts
├── router/        # todas las rutas, con meta.title
├── layouts/       # el marco de la app
└── assets/styles/ # hoja global: settings/ (tokens), elements/ (familias), components/ (BEM)
tests/             # unit/ (Vitest) y e2e/ (Playwright)
docs/              # registros y guías (índice: docs/README.md)
```

Alias: `@/` → `src/`, el único.

### Dónde va cada pieza

| Pieza nueva                       | Va en                                        | Regla                              |
| --------------------------------- | -------------------------------------------- | ---------------------------------- |
| Pantalla de un módulo             | `src/modules/<módulo>/pages/`                | Abre con `PageHeader`              |
| Componente de un solo módulo      | `src/modules/<módulo>/components/`           |                                    |
| Componente que usan dos módulos   | `src/shared/components/`                     | Nunca se importa de otro módulo    |
| Llamadas a la API                 | `src/modules/<módulo>/services/`             | Sólo con `http`; tipos en `types/` |
| Lo que se pide con caché          | `src/modules/<módulo>/queries/`              | Pinia Colada sobre el servicio     |
| Estado de toda la app             | `src/core/stores/`                           |                                    |
| Formato de fecha, moneda y número | `src/core/utils/format.ts`                   | Uno solo para todo el proyecto     |
| Estilo global                     | `src/assets/styles/components/_<pieza>.scss` | Clases BEM                         |

Un módulo no importa de otro (lo rechaza ESLint): lo que usan dos va a
`shared/` o `core/`.

## Convenciones

- **Comentarios:** explican el porqué en una o dos líneas. El razonamiento
  largo va a `docs/DECISIONS.md` y el código cita su ID.
- **Documentación** (`docs/`, índice en `docs/README.md`): las decisiones van a
  `DECISIONS.md`, la deuda a `TECH-DEBT.md` con los números de sus comandos, y
  lo que encuentres y no arregles a `ISSUES.md`, en el mismo cambio. El formato
  está en `.claude/rules/docs.md`.
- **Textos de UI:** español, de tú y sin i18n. Fechas, importes y números, con
  los formateadores de `src/core/utils/format.ts`, nunca en ISO.
- **Nombres:** identificadores, archivos, carpetas y commits en inglés; el
  contenido, en español. PascalCase para `.vue` y camelCase para `.ts`
  (`orders.service.ts`).
- **Excepciones de lint:** siempre con su motivo,
  `// eslint-disable-next-line <regla> -- <motivo>`.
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
  commits separados por tema. El pre-commit (husky y lint-staged) formatea y
  lintea lo que entra; si falla, se arregla la causa. Un commit que sólo
  reformatea va solo, con su SHA en `.git-blame-ignore-revs`.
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
| No debe depender del criterio del modelo | Un permiso en `.claude/settings.json`, o una regla de ESLint o Stylelint                       |
| Ya la verifica una herramienta           | Una línea que nombra la herramienta                                                            |
| Es sólo tuya                             | `CLAUDE.local.md` o `~/.claude/`                                                               |

Rules de `.claude/rules/` (conjuntos en `.claude/standard.json`): `buttons`,
`cards`, `pages`, `states`, `color`, `type`, `motion`, `forms`, `charts`,
`voice`, `access` (diseño) · `components`, `vuetify`, `typescript`, `stores`,
`services`, `modules` (código) · `tests`, `unit-tests`, `e2e` (pruebas) ·
`docs` · propias del proyecto (`project`): `skin`.
