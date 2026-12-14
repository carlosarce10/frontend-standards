---
# conjunto: ux · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/*{Chart,chart,Grafica,grafica}*'
  - '**/charts/**'
---

# Gráficas

- Antes de una gráfica, responde qué decisión ayuda a tomar. Una cifra sola va
  en una tarjeta de cifra, no en una gráfica.
- Para comparar partes de un total con pocas categorías se usan barras
  horizontales de un tono con su porcentaje, no un pastel.
- Lleva un solo eje, una rejilla fina y columnas angostas. El tooltip enseña
  todas las series del punto.
- Con dos series o más, la leyenda queda a la vista con el total de cada una.
- Los colores de las series salen de los tokens de la piel, en un orden fijo y
  validados en los dos temas. Los colores de estado no son series, salvo que la
  serie sea un estado.
- Toda gráfica tiene su tabla («Ver tabla») y una etiqueta para lectores de
  pantalla.
- La configuración se arma en funciones puras con los colores ya resueltos del
  tema, y la gráfica se vuelve a pintar al cambiar de tema.
- jsdom no dibuja `<canvas>`: una gráfica se comprueba en un navegador real, en
  los dos temas.
