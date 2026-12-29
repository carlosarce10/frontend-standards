---
# conjunto: ux · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/*{Card,Tile,Grid,List,Skeleton,Page,View}*.{vue,tsx,jsx,svelte}'
  - '**/*-{card,tile,grid,list,skeleton,page,view}.{vue,tsx,jsx,svelte}'
  - '**/{cards,pages,views}/**/*.{vue,tsx,jsx,svelte}'
---

# Tarjetas

Una tarjeta resume una entidad y lleva a su detalle. En 2 o 3 segundos tiene que
quedar claro qué es, en qué estado está y qué se puede hacer con ella.

- **Antes de dibujarla**, clasifica cada campo y enseña la tabla (skill
  `/frontend-standards:card-levels`):

  | Nivel  | Qué lleva                                                   | Cuántos       |
  | ------ | ----------------------------------------------------------- | ------------- |
  | N1     | El nombre y el único valor que justifica la tarjeta         | 1–2           |
  | N2     | Lo que cambia la decisión: estado, categoría, tendencia     | 2–4           |
  | N3     | Soporte: descripción corta, etiquetas, fecha relativa       | 0–3           |
  | N4     | Una acción visible, o la tarjeta entera como enlace         | 0–1           |
  | Oculto | Ids, horas exactas, vacíos, historiales, las demás acciones | En el detalle |

  Si un campo cabe en dos niveles, va al más bajo. La prueba es una rejilla de
  20 tarjetas: ¿el dato sirve para comparar o para decidir?

- El valor va antes que su etiqueta: «99.4 % disponible», «3 pendientes». Los
  pares «Etiqueta: valor» son del detalle, nunca de una tarjeta de rejilla.
- Como mucho, tres tamaños y dos pesos. La jerarquía la hacen el tamaño, el
  peso y el espacio, no más cajas ni más color.
- Si sólo abre el detalle, la tarjeta entera es el enlace y no lleva botones.
  Si hay más acciones, «Ver detalle» va en el pie y el resto en ⋯. Lo
  destructivo nunca va en la tarjeta.
- En una rejilla todas miden lo mismo: el texto largo se corta a dos líneas y el
  pie queda abajo en toda la fila.
- Una rejilla tiene cuatro estados: con datos, cargando (un esqueleto con la
  forma de la tarjeta), vacía y con error. Un N1 o N2 sin dato dice «Sin datos»;
  un N3 vacío no se pinta.
- No hay tarjetas dentro de tarjetas. Dentro, los grupos se separan con espacio,
  con un divisor o con una región tenue sin borde ni sombra.
- Una cifra suelta va en una tarjeta de cifra (etiqueta, valor y cambio frente
  al periodo anterior, con flecha), no en una gráfica.
