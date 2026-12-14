---
# conjunto: vue · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/src/modules/**'
  - '**/src/router/**'
---

# Módulos, rutas y estructura

- Hay una carpeta por funcionalidad en `src/modules/<módulo>/`, con sólo las
  subcarpetas que use: `pages/`, `components/`, `services/`, `queries/`,
  `stores/`, `types/`, `utils/` y `composables/`.
- Un módulo no importa de otro; lo rechaza ESLint. Lo que usan dos módulos sube
  a la capa compartida que nombra `CLAUDE.md`.
- Una funcionalidad nueva con ruta y endpoints propios es un módulo. Una pestaña
  más de algo que ya existe es un submódulo.
- Todas las rutas viven en `src/router/`, con import dinámico de cada página y
  `meta.title` en cada ruta. El título de la pestaña y el encabezado lo leen de
  ahí.
- Las carpetas van en inglés y kebab-case, las páginas son `<Nombre>Page.vue`,
  los componentes van en PascalCase y el resto en camelCase
  (`orders.service.ts`).
- Los formateadores de fecha, moneda y número son uno solo para todo el
  proyecto, en sus utilidades compartidas.
