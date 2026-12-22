---
# conjunto: ux · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/*.{vue,tsx,jsx,svelte}'
  - '**/*.{scss,css}'
---

# Tipografía

- Las familias son tokens por su rol (`--font-display`, `--font-body`). La
  hoja de tipografía se las da a las etiquetas, y sólo a ellas: un componente
  que no hereda la suya la toma en sus propios estilos, por su token
  (`font-family: var(--font-display)`), nunca por su nombre. El atajo `font`
  sólo va en esa hoja. Stylelint rechaza, fuera de ella, la familia por su
  nombre y el atajo.
- Todo tamaño de letra sale de la escala de tokens (`--font-size-*`), nunca un
  valor suelto. Lo rechaza Stylelint.
- El tamaño del cuerpo y el mínimo los fija `PRODUCT.md` según quién lee. Si
  algo no cabe, se reacomoda (otra línea, otra columna, desplazamiento dentro
  del bloque), pero la letra no se baja.
- Las cifras en columna, los importes y las horas usan cifras tabulares
  (`font-variant-numeric: tabular-nums`). Un código que se copia (folio, serie,
  IP) lleva la clase de identificador de la piel.
- Los botones y las etiquetas no llevan mayúsculas forzadas en el texto. Una
  etiqueta en versalitas usa `text-transform`, nunca el texto escrito en
  mayúsculas.
- Los títulos usan `text-wrap: balance` y los párrafos `text-wrap: pretty`.
- Un texto largo sin espacios (un correo, una URL) se parte con
  `overflow-wrap`, nunca con `word-wrap` ni `word-break: break-word`.
- El título de un bloque no compite con el de la página: lleva un paso menos de
  tamaño o de peso.
