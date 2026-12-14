---
# conjunto: bemit · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/*.{scss,css}'
  - '**/*.vue'
---

# Puntos de quiebre

- **Los puntos de quiebre viven en un mapa de `settings`** (`$breakpoints`), en
  `em` para que sigan el tamaño de letra que elige la persona en el navegador.
  Cada uno lleva un comentario con lo que cambia en ese ancho.
- **Un `@media` por ancho o alto sólo dentro de un mixin de `tools`**
  (`@include from(md) { … }`), nunca con el número escrito en un componente.
  Lo rechaza Stylelint. Las consultas que no son de tamaño
  (`prefers-reduced-motion`, `prefers-color-scheme`, `hover`, `pointer`) se
  escriben directas.
- **Antes de añadir un punto de quiebre**, que la maquetación se adapte sola:
  - una rejilla con `repeat(auto-fit, minmax(<mínimo>, 1fr))`;
  - `flex-wrap` con `gap`;
  - tamaños y espacios con `clamp()` entre dos tokens;
  - una consulta de contenedor (`@container`) si el bloque cambia según el
    sitio que le dan, no según la pantalla.
- **Un punto de quiebre nuevo** entra en el mapa con su porqué, no en un
  componente. Si un solo bloque lo necesita, casi siempre es una consulta de
  contenedor.
- **Teléfono primero si `PRODUCT.md` lo dice** («Diseño base»): los estilos
  base son los del ancho más angosto y cada punto suma desde un ancho mínimo
  (`from`). Con `CONFIG.mobileFirst`, Stylelint rechaza `max-width` en los
  mixins. Escritorio primero, al revés (`until`), pero nunca las dos en el
  mismo bloque.
- **Se revisa en los anchos de `PRODUCT.md`**, del más angosto al más ancho:
  nada se corta, nada se desplaza a lo ancho salvo una tabla dentro de su
  contenedor, y el objetivo táctil se mantiene.
- Lo que un ancho no muestra se quita con `display: none`, que lo saca también
  del foco y del lector de pantalla. Nunca se esconde sacándolo de la pantalla
  ni con opacidad cero.
