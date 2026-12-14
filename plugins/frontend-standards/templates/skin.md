---
# conjunto: project · propia de {{Nombre del proyecto}}; se cambia aquí
paths:
  - '**/*.{vue,tsx,jsx,scss,css}'
  - '{{archivo de tokens}}'
---

# Piel de {{Nombre del proyecto}}

Cómo se aplican aquí los roles de `color.md`. Los valores viven en
`{{archivo de tokens}}` y el resumen en `DESIGN.md`.

- **Acción principal:** {{cómo se pide aquí: la prop, la variante o la clase
  del botón con el token}}. La secundaria, el mismo token en tonal.
- **Estructura:** {{el menú y la barra van en `{{token}}`}}.
- **Cifra destacada:** {{clase o token}}. Una sola por pantalla.
- **Neutros:** {{el color de texto con alfa, tal como se escribe aquí}} con
  los alfas de `DESIGN.md`. Nunca un gris nuevo.
- **Profundidad:** {{«sin sombra: la profundidad es tonal» o «sombras sólo con
  `var(--shadow-sm)` y `var(--shadow-md)`»}}.
- **Radios:** {{qué radio lleva cada pieza: campos, tarjetas, diálogos,
  botones}}.
- **Tipografía:** {{familias, para qué es cada una y el tamaño del título de
  página y de bloque}}.
- **Excepciones decididas:** {{cada una con su D-n de `docs/DECISIONS.md`}}.
