---
# conjunto: ux · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/*.{scss,css}'
  - '**/*.{vue,svelte}'
  - '**/*{Transition,Animation,Animated,Motion}*.{tsx,jsx}'
---

# Movimiento

- Hay una sola escala de duraciones, en tokens: 120 ms (hover y foco), 140 ms
  (salidas), 180 ms (menús, tooltips y entrada de bloques) y 240 ms (diálogos,
  paneles y menú lateral), todas con una curva de salida suave (`ease-out`).
  Ninguna `cubic-bezier` lleva un valor mayor que 1, porque rebota.
- Nada pasa de 250 ms, salvo un indicador de carga en bucle.
- Sólo se animan `transform` y `opacity`. Nunca `width`, `height`, `top`,
  `margin` ni `box-shadow`: una sombra que cambia va en un pseudoelemento y se
  anima su opacidad.
- Lo que se abre crece desde lo que lo abrió (un menú desde su botón), un
  diálogo sube unos pocos píxeles y un panel lateral entra por su lado.
- Con «reducir movimiento», el movimiento no desaparece: se vuelve un fundido
  en su sitio. Las animaciones leen variables de distancia y escala, que ese
  modo pone en 0 y 1.
- Sólo un indicador de carga lleva una animación infinita, y se detiene con
  «reducir movimiento».
- Todo movimiento nuevo se mira también en un equipo modesto, no sólo en el de
  desarrollo.
