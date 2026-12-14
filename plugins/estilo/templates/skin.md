---
# conjunto: project · propia de {{Nombre del proyecto}}; se cambia aquí
paths:
  - '**/*.{vue,scss,css}'
  - '{{archivo de tokens, p. ej. src/plugins/vuetify.ts}}'
---

# Piel de {{Nombre del proyecto}}

Cómo se aplican aquí los roles de `color.md`. Los valores viven en
`{{archivo de tokens}}` y el resumen en `DESIGN.md`.

- **Acción principal:** `color="{{token}}" variant="flat"`. La secundaria, el
  mismo token en `variant="tonal"`.
- **Estructura:** {{el menú y la barra van en `{{token}}`}}.
- **Cifra destacada:** {{clase o token}}. Una sola por pantalla.
- **Neutros:** `rgba(var(--v-theme-on-surface), <alfa>)` con los alfas de
  `DESIGN.md`. Nunca un gris nuevo.
- **Profundidad:** {{«sin sombra: la profundidad es tonal» o «sombras sólo con
  `var(--shadow-sm)` y `var(--shadow-md)`»}}.
- **Radios:** {{qué radio lleva cada pieza: campos, tarjetas, diálogos,
  botones}}.
- **Tipografía:** {{familias, para qué es cada una y el tamaño del título de
  página y de bloque}}.
- **Excepciones decididas:** {{cada una con su D-n de `docs/DECISIONS.md`}}.
