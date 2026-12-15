# Secciones de CLAUDE.md para un proyecto React

`adopt` copia cada sección en el hueco `{{stack: <sección>}}` de
`templates/CLAUDE.md`, y llena lo que va entre `{{…}}` con lo que dice el repo.

## Stack

Versiones en `package.json`; Node, en `.nvmrc`. {{React con TypeScript y Vite;
React Router con una ruta diferida por pantalla; TanStack Query para el estado
del servidor, sin estado global propio; React Hook Form con Zod; React Aria
Components para diálogos, menús y otros componentes complejos; oxlint con
reglas tipadas, Prettier y Stylelint; Vitest, Testing Library y MSW;
Playwright.}}

## Comandos

```bash
npm run dev           # servidor de desarrollo
npm run build         # tipos y build de producción
npm run typecheck     # tipos con tsc, con techo de 0 errores
npm run lint          # oxlint con reglas tipadas, sin avisos
npm run lint:styles   # Stylelint sin avisos
npm run lint:dead     # knip: archivos, exports y dependencias sin uso (contador en TECH-DEBT)
npm run test          # pruebas unitarias, una vez
npm run test:e2e      # Playwright: cada ruta en los dos temas
npm run format        # Prettier sobre todo el repo: no lo corras
npm run verify        # formato, lint, estilos, tipos, unitarias, build y E2E: lo mismo que el CI
```

## Estructura

`src/` se organiza por funcionalidad. Entre paréntesis, lo que cada carpeta
puede importar; oxlint rechaza el resto.

```text
src/
├── app/           # arranque, rutas, proveedores, layouts y guardas (todo)
├── <dominio>/     # una carpeta por funcionalidad (api, ui, lib)
├── api/           # cliente HTTP, errores y queries por recurso (lib)
├── ui/            # componentes visuales, sin lógica de negocio (nada del proyecto)
├── styles/        # SCSS en capas de ITCSS; lo importa sólo el arranque
├── lib/           # funciones puras, sin React (nada del proyecto)
├── mocks/         # API simulada con MSW; sólo la importan las pruebas
└── test/          # preparación de Vitest
e2e/               # Playwright
docs/              # registros y guías (índice: docs/README.md)
```

Alias: `@/` → `src/`. Imports con `./` dentro de la misma carpeta o hacia
abajo, y todo lo demás con `@/`; nunca `../`.

## Convenciones

- **Archivos:** componentes `PascalCase.tsx`, hooks `useAlgo.ts`, el resto
  `camelCase.ts`; carpetas en kebab-case. Sin archivos barril.
