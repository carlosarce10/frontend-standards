---
# conjunto: ux · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/*.{vue,tsx,jsx,svelte}'
---

# Accesibilidad

- Todo se usa con teclado y el foco se ve. Un diálogo atrapa el foco y, al
  cerrarse, lo devuelve a quien lo abrió.
- Lo que se toca mide al menos el objetivo táctil de `PRODUCT.md` (44 px si no
  dice otra cosa).
- Un botón que sólo tiene icono lleva `aria-label`, y un icono decorativo,
  `aria-hidden`.
- Hay un solo encabezado de nivel 1 por página, y los niveles no se saltan.
- El contraste es AA en los dos temas (ver `color.md`).
- Una tarjeta clicable entera es un solo elemento interactivo, sin botones
  dentro.
- Los avisos que aparecen solos se anuncian con `aria-live`. Un esqueleto se
  anuncia una vez, no pieza por pieza.
