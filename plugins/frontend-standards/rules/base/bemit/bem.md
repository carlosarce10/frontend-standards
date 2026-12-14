---
# conjunto: bemit · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/*.{scss,css}'
  - '**/*.{vue,tsx,jsx}'
---

# Nombres de clase (BEM con prefijos)

- **BEM en kebab-case y en inglés:** `bloque`, `bloque__elemento`,
  `bloque--modificador` y `bloque__elemento--modificador`. Lo exige Stylelint.
- **En la hoja global, toda clase lleva el prefijo de su capa** (`itcss.md`):
  `o-` objeto, `l-` marco de la app o de la página, `c-` componente, `u-`
  utilidad. Stylelint rechaza ahí cualquier otra, salvo las de estado y las de
  la librería.
- **Un elemento no tiene elementos:** `c-card__title`, nunca
  `c-card__header__title`. Si el elemento necesita partes, es otro bloque.
- **Un elemento no se usa fuera de su bloque**, y un modificador va siempre con
  su clase base: `class="c-card c-card--feature"`.
- **El estado sale primero del atributo:** `[aria-current='page']`,
  `[aria-expanded='true']`, `[aria-pressed]`, `[aria-invalid='true']`,
  `:disabled`, `:checked`. Sólo sin atributo que lo diga, `is-` o `has-`, y
  nunca solos: `.c-tab.is-active`, no `.is-active`.
- **Una utilidad hace una sola cosa** (`u-sr-only`, `u-nowrap`) y no tiene
  elementos ni modificadores. Si hacen falta tres utilidades juntas, es un
  bloque.

## Especificidad

- Sin `#id` en un selector y sin `!important` fuera de `utilities/`; lo
  rechaza Stylelint.
- Una clase por selector siempre que se pueda. No se encadenan ni se anidan
  clases para ganar: se cambia de capa o se baja el peso del otro con `:where()`.
- El anidado de Sass sólo para `&__elemento`, `&--modificador`, el estado
  (`&.is-…`, `&[aria-…]`) y las pseudoclases. Nunca un bloque dentro de otro.
- Un bloque no cambia por dónde está (`.c-sidebar .c-card`): eso es un
  modificador del bloque (`c-card--compact`).

## Clases de la librería

- La hoja global ajusta una clase de la librería de componentes sólo en un
  parcial propio de `components/`, con el motivo en un comentario. Su prefijo
  va en `CONFIG.vendorClasses` del preset de Stylelint.
- Un componente nunca depende de la estructura interna de la librería si la
  librería ofrece una prop, una variante o un token para lo mismo.

## Estilos de un componente

- Los estilos con ámbito propio (los que el componente encapsula) usan BEM sin
  prefijo: el ámbito ya los aísla. Llevan prefijo sólo cuando ajustan un
  bloque de la hoja global (`.c-card__title`).
- Un estilo que se repite en dos componentes sube a la hoja global como bloque
  `c-`.
