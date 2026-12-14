---
# conjunto: ux · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/*.{vue,tsx,jsx,svelte}'
---

# Componentes de la casa

Estos son los componentes de la casa, por rol. El proyecto puede llamarlos de
otra forma, y `DESIGN.md` dice cómo:

| Rol                  | Componente                    |
| -------------------- | ----------------------------- |
| Encabezado de página | `PageHeader`                  |
| Barra de la pantalla | `PageToolbar`                 |
| Bloque de contenido  | `SectionCard`                 |
| Panel de detalle     | `DetailPanel`                 |
| Vacío o error        | `EmptyState`                  |
| Confirmación         | `ConfirmDialog`               |
| Fecha y periodo      | `DateField`, `DateRangeField` |
| Avisos               | `useNotification()`           |

- Antes de escribir uno nuevo, comprueba que no exista ya, con este nombre o con
  el que le da `DESIGN.md`.
