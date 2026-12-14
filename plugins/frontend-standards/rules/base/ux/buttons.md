---
# conjunto: ux · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/*.{vue,tsx,jsx,svelte}'
---

# Acciones y botones

- Cada barra, tarjeta o diálogo tiene **como mucho una acción principal**. Las
  demás pesan menos según lo que hacen:

  | Rol         | Cuándo                                                   | Peso                                                                    |
  | ----------- | -------------------------------------------------------- | ----------------------------------------------------------------------- |
  | Principal   | Lo que la persona vino a hacer ahí                       | Con relleno, en el color de acción de la piel                           |
  | Secundaria  | Otra forma de lo mismo: exportar, enviar, guardar como   | Tonal, junto a la principal                                             |
  | Apoyo       | Ver, actualizar, reintentar, cancelar, cerrar, volver    | Sólo texto, sin relleno ni borde                                        |
  | Destructiva | Lo que no se deshace: borrar, cancelar un cobro, revocar | Texto en el color de error; toma cuerpo sólo al apuntarla o con el foco |

- El orden en una fila es apoyo, secundaria y principal, con la destructiva al
  final y separada. En un diálogo, «Cancelar» va en un extremo y la principal o
  la destructiva en el otro.
- El texto del botón dice lo que pasa: «Registrar pago», «Eliminar cliente».
  Nunca «Aceptar», «OK» ni «Confirmar» a secas.
- Lo que no se deshace pide confirmación. La pregunta nombra el objeto
  («¿Eliminar a Ana López?»), el botón repite el verbo y el foco empieza en
  «Cancelar». Si el backend permite deshacer, un aviso con «Deshacer» sustituye
  a la confirmación.
- Lo destructivo nunca va al frente de una tarjeta ni en el encabezado de la
  página. Va en el detalle, en el menú ⋯ o en el pie del panel.
- Una fila de botones nunca se parte en dos renglones. Si no cabe, se queda la
  principal y el resto pasa a «Más acciones».
- Las acciones de una fila de tabla son iconos con `aria-label` en la última
  columna, y la que borra va en el color de error. Si serían más de tres, la
  fila abre su detalle y las acciones viven ahí.
- El tamaño es el normal del sistema con ratón y el objetivo táctil de
  `PRODUCT.md` en pantallas táctiles. Un botón con texto no va en tamaño pequeño,
  salvo dentro de un aviso.
- Un botón ocupado muestra la carga en sí mismo y no se puede volver a pulsar.
