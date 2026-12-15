---
# conjunto: react · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/src/**/*.{ts,tsx}'
---

# Estructura de un proyecto React

El mapa de carpetas del proyecto, con lo que cada una puede importar, está en
`CLAUDE.md`, y oxlint lo hace cumplir con un `no-restricted-imports` por
carpeta.

- **Una carpeta por funcionalidad, con las dependencias en una sola
  dirección**: `app/` (arranque, rutas y proveedores) importa todo; una
  funcionalidad importa lo compartido (`api/`, `ui/`, `lib/`) y nunca otra
  funcionalidad; lo compartido no importa funcionalidades. Lo que usan dos
  funcionalidades sube a lo compartido.
- **`ui/` no tiene lógica de negocio ni llamadas a la API**, y `lib/` son
  funciones puras sin React. Ninguna de las dos importa nada del proyecto.
- **Imports: `./` dentro de la carpeta o hacia abajo, y `@/` para todo lo
  demás. Nunca `../`**; oxlint lo rechaza. Sin barriles (`code.md`).
- **Las rutas viven en un solo archivo** (`app/router.tsx`), con cada pantalla
  diferida con `lazy` en su ruta, e importan de `react-router`.
- **Hay al menos un error boundary en la ruta raíz**: sin él, un error de
  render deja la página en blanco. Uno más cerca de una sección sólo si allí
  tiene sentido otro mensaje.
- **Nombres:** componentes `PascalCase.tsx`, hooks `useAlgo.ts` y el resto
  `camelCase.ts`; carpetas en inglés y kebab-case. Una pantalla es
  `<Nombre>Page.tsx`.
- **La prueba vive junto al archivo que prueba** (`OrderCard.test.tsx`).
- **Una carpeta se crea cuando tiene contenido**: no se adelantan `hooks/` ni
  `utils/` vacías.
- **Variables de entorno:** sólo las `VITE_*` llegan al navegador, así que
  nunca llevan un secreto. Se tipan en `ImportMetaEnv` y lo local va en
  `.env.local`, ignorado por git.
- **El arranque monta la app dentro de `<StrictMode>`.**
