# Secciones de CLAUDE.md para un proyecto Vue

`adopt` copia cada sección en el hueco `{{stack: <sección>}}` de
`templates/CLAUDE.md`, y llena lo que va entre `{{…}}` con lo que dice el repo.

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
npm run typecheck     # tipos con vue-tsc, con techo de 0 errores
npm run lint          # ESLint sin avisos
npm run lint:styles   # Stylelint sin avisos
npm run lint:dead     # knip: archivos, exports y dependencias sin uso (contador en TECH-DEBT)
npm run test          # pruebas unitarias, una vez
npm run test:e2e      # compila y corre Playwright: cada ruta en los dos temas
npm run format        # Prettier sobre todo el repo: no lo corras
npm run verify        # formato, lint, estilos, tipos, unitarias, build y E2E: lo mismo que el CI
```

## Estructura

```text
src/
├── modules/       # un módulo por carpeta (pages/, components/, services/, queries/, stores/, types/)
├── shared/        # componentes, composables y servicios que usan dos módulos o más
├── core/          # configuración, stores de toda la app, utilidades sin estado y tipos
├── plugins/       # vuetify.ts (tema y defaults: el único archivo con color) y http.ts
├── router/        # todas las rutas, con meta.title
├── layouts/       # el marco de la app
└── assets/styles/ # hoja global en capas de ITCSS (settings/ … utilities/), con main.scss
tests/             # unit/ (Vitest) y e2e/ (Playwright)
docs/              # registros y guías (índice: docs/README.md)
```

Alias: `@/` → `src/`, el único.

### Dónde va cada pieza

| Pieza nueva                       | Va en                                         | Regla                                          |
| --------------------------------- | --------------------------------------------- | ---------------------------------------------- |
| Pantalla de un módulo             | `src/modules/<módulo>/pages/`                 | Abre con `PageHeader`                          |
| Componente de un solo módulo      | `src/modules/<módulo>/components/`            |                                                |
| Componente que usan dos módulos   | `src/shared/components/`                      | Nunca se importa de otro módulo                |
| Llamadas a la API                 | `src/modules/<módulo>/services/`              | Sólo con `http`; tipos en `types/`             |
| Lo que se pide con caché          | `src/modules/<módulo>/queries/`               | Pinia Colada sobre el servicio                 |
| Estado de toda la app             | `src/core/stores/`                            |                                                |
| Formato de fecha, moneda y número | `src/core/utils/format.ts`                    | Uno solo para todo el proyecto                 |
| Estilo global                     | `src/assets/styles/components/_<bloque>.scss` | Bloque `c-` en BEM; se registra en `main.scss` |

Un módulo no importa de otro (lo rechaza ESLint): lo que usan dos va a
`shared/` o `core/`.

## Convenciones

- **Archivos:** PascalCase para `.vue` y camelCase para `.ts`
  (`orders.service.ts`).
