---
# conjunto: ux · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/*.{vue,tsx,jsx,svelte}'
  - '**/*.{scss,css}'
---

# Color

- El color se usa por **rol**. `DESIGN.md` liga cada rol a un token, y el
  componente nombra el token, nunca el valor:
  - **Acción:** la acción principal y lo elegido (pestaña, opción, casilla,
    interruptor).
  - **Estructura:** el marco, el menú y la barra; lo que orienta sin pedir nada.
  - **Destacado:** la cifra que más importa de la pantalla. Una sola.
  - **Estado:** éxito, aviso, error e información. Sólo para estado.
  - **Neutros:** texto, bordes y fondos, como alfas del color de texto.
- Ningún valor de color fuera del archivo de tokens: ni hex, ni `rgb()` con
  números, ni nombres de color, ni la paleta Material. Lo rechaza Stylelint en
  las hojas, y el preset del linter en el código cuando el stack lo permite.
- Un neutro nuevo no es un gris nuevo, sino uno de los alfas del texto que
  define la piel (primario, medio, apagado, deshabilitado, borde, fondo sutil).
- El texto sobre un color de tema usa su pareja `on-*`, nunca blanco o negro
  fijos.
- El estado nunca va sólo en el color: lleva texto o icono. Un estado de una o
  dos palabras puede ir en un chip. Un aviso más largo lleva el color en el
  icono y el texto en tinta normal.
- Un fondo tintado es el color del rol con alfa, no una variante clara
  inventada.
- El contraste es AA en los dos temas: 4.5:1 en texto normal y 3:1 en texto
  grande e iconos. La piel lo comprueba con `contrast.mjs` (skill
  `/frontend-standards:skin`).
- Ninguna pantalla se da por buena sin verla en el tema claro y en el oscuro:
  casi todos los defectos de color se ven sólo en uno.
- Lo que se dibuja en `<canvas>` o se imprime no lee variables de CSS. Toma el
  color ya resuelto de los tokens, nunca un literal.
