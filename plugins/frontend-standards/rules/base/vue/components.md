---
# conjunto: vue · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/*.vue'
---

# Componentes Vue

Lo de TypeScript está en `typescript.md`, si el proyecto lo usa.

- Siempre `<script setup>`; nada de Options API en código nuevo. `v-model` con
  `defineModel` y props sin el atajo de array. Lo exige ESLint.
- Los eventos van en camelCase y con el verbo primero (`selectRow`,
  `toggleMenu`).
- Ningún comentario va antes del elemento raíz del `<template>`, porque vuelve
  el componente un fragmento y deja de heredar atributos. El comentario va
  dentro de la raíz.
- Siempre `<style scoped>`. Un estilo que se repite en dos componentes sube a la
  hoja global como clase BEM. Un `<style>` de más de 80 líneas pasa a su propio
  `.scss` junto al componente (`<style scoped lang="scss" src="./Nombre.scss">`).
  Lo exige ESLint.
- Estos son los componentes de la casa. El proyecto puede llamarlos de otra
  forma, y `DESIGN.md` dice cómo:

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

  Antes de escribir uno nuevo, comprueba que no exista ya.

- Saltarse una regla de lint exige el motivo a la vista:
  `// eslint-disable-next-line <regla> -- <motivo>`, y en estilos,
  `/* stylelint-disable-next-line <regla> -- <motivo> */`.
- Usa `overflow-wrap`, nunca `word-wrap` ni `word-break: break-word`.
