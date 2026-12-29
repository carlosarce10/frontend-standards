---
# conjunto: ux · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/*{Page,View,Screen,Layout,Shell,Header,Toolbar,Panel,Drawer,Detail,Dialog,Table}*.{vue,tsx,jsx,svelte}'
  - '**/*-{page,view,screen,layout,shell,header,toolbar,panel,drawer,detail,dialog,table}.{vue,tsx,jsx,svelte}'
  - '**/{pages,views,layouts}/**/*.{vue,tsx,jsx,svelte}'
---

# Páginas

- Toda página abre con su **encabezado**: el único título de nivel 1, el mismo
  icono que en el menú y una línea de contexto. Puede llevar las acciones de la
  página, pero nunca filtros, búsqueda ni selectores. Si `PRODUCT.md` pide
  pantallas tranquilas, el encabezado lleva sólo texto.
- Debajo, si hace falta, va una **barra** con lo que vale para toda la
  pantalla, en una fila: la vista (control segmentado), los filtros y el
  periodo. Lo que sólo afecta a un bloque va en la cabecera de ese bloque.
- Luego va **un bloque por grupo** de información relacionada: un resumen, una
  lista o una tabla con sus filtros. Los bloques se ponen lado a lado cuando
  caben, y una tabla ancha va sola.
- El **marco de la página** pone los márgenes y la separación entre bloques.
  Una página no añade márgenes propios a sus bloques de primer nivel ni fija una
  altura mínima.
- El detalle se abre en un panel lateral, sin cambiar de pantalla, y la URL lo
  refleja (`?registro=<id>`) para que se pueda enlazar y se cierre con Atrás o
  Esc. Una página de detalle propia sólo si el registro no cabe en un panel.
- Un alta o una edición corta va en un diálogo que abre un botón «Nuevo …». La
  página queda para la lista.
- Para elegir entre 2 y 4 opciones excluyentes se usa un control segmentado, y
  con más opciones, una lista desplegable. Nunca una fila de chips, que se
  desacomoda al crecer.
- Una tabla lleva el título, la búsqueda y la acción principal en una línea de
  su cabecera. Si es más ancha que su bloque, se desplaza dentro de él con la
  cabecera fija, y la primera columna queda fija si identifica la fila.
- Ningún mensaje va suelto sobre el fondo. Un vacío o un error va centrado en su
  bloque, con un icono, qué pasó, qué hacer y su acción.
- Diseña para el ancho más angosto de `PRODUCT.md` y revisa hasta el más ancho.
  Si algo no cabe, se reacomoda; la letra no se achica.
