---
# conjunto: bemit · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/*.{scss,css}'
  - '**/*.vue'
---

# Capas de la hoja global (ITCSS)

La hoja global vive en una carpeta de estilos con una subcarpeta por capa. Cada
capa gana a las anteriores, así que una regla se escribe en la capa que le toca,
no con un selector más pesado.

| Capa         | Qué lleva                                                  | Prefijo    |
| ------------ | ---------------------------------------------------------- | ---------- |
| `settings`   | Tokens (variables CSS) y mapas de Sass                     | —          |
| `tools`      | Mixins y funciones; no generan CSS por sí solos            | —          |
| `generic`    | El reinicio mínimo; se omite si la librería ya normaliza   | —          |
| `elements`   | Etiquetas HTML sin clase (`body`, `h1`, `a`, `input`)      | —          |
| `objects`    | Patrones de maquetación sin decoración; el marco de la app | `o-`, `l-` |
| `components` | Piezas de la interfaz, una por bloque                      | `c-`       |
| `utilities`  | Una sola tarea cada una; ganan a todo lo anterior          | `u-`       |

- **Un parcial por bloque**, con el nombre del bloque sin prefijo:
  `components/_card.scss` define `.c-card` y sus elementos. Un bloque nunca se
  reparte entre dos parciales.
- **El parcial no se carga solo:** se registra en el `main.scss` de la hoja,
  dentro de su capa y en el orden de la tabla. El parcial no declara su capa.
- **`@use` y `@forward`**, nunca `@import`, que Sass ya retira. Un parcial que
  usa un mixin lo trae con `@use '../tools/<archivo>' as *`.
- **Todo valor visual es un token de `settings`:** color, espacio
  (`--space-*`), radio, sombra, familia y tamaño de letra, duración y capa de
  apilado (`z-index`). Un valor nuevo es un token nuevo, nunca un literal en un
  componente. Stylelint lo exige en color, letra, radio y sombra (fuera de las
  hojas de tokens); el espacio, la duración y el apilado, la revisión.
- **Con capas de cascada (`@layer`):** `main.scss` declara el orden una vez
  (`@layer settings, generic, elements, objects, components, utilities;`) y
  carga cada parcial dentro de la suya con `meta.load-css`. Así una utilidad
  gana a un componente aunque su selector pese menos.
- **`@layer` sólo si nada queda fuera de capa.** El CSS sin capa le gana a
  cualquier capa: si la librería de componentes trae el suyo sin capa, o se
  mete en una capa anterior a las propias o la hoja no usa `@layer`. La rule de
  la librería dice cómo.
- **Sin `@layer`, manda el orden:** `main.scss` carga las capas en el orden de
  la tabla y un parcial no se carga desde otro sitio.
- Los estilos de un componente que viven junto a él (con ámbito propio) no son
  la hoja global: siguen `bem.md`, pero no van en una capa ni llevan prefijo.
