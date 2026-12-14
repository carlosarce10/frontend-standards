---
name: product
description: Escribe o actualiza PRODUCT.md, el contexto de uso de un proyecto (quién lo usa, dónde, con qué dispositivo, qué tareas y con qué prisa) y las restricciones que salen de ahí, como el objetivo táctil o la letra mínima. Úsala al empezar un proyecto, antes de diseñar pantallas o una piel, o cuando cambie quién usa la app.
---

# Contexto del producto

`PRODUCT.md` dice para quién se diseña. Las rules de `frontend-standards` leen de ahí los
valores que cambian de un proyecto a otro (objetivo táctil, letra mínima,
anchos, encabezado), y la piel parte de él. La plantilla está en
`${CLAUDE_PLUGIN_ROOT}/templates/PRODUCT.md`.

## Pasos

1. Lee lo que ya existe: `PRODUCT.md`, `README.md`, especificaciones en `docs/`
   o en `.claude/` y las rutas de la app. No preguntes lo que el repo ya dice.
2. Pregunta lo que falte, en una sola ronda y con opciones cuando se pueda:
   - Quién usa la app y qué tarea hace más veces al día.
   - En qué dispositivo y en qué entorno (de pie, con prisa, con sol, de
     noche).
   - Si hay personas mayores o con la vista cansada.
   - El ancho más angosto en que se usa.
   - Si las pantallas deben ser tranquilas (encabezado sólo con texto).
3. Escribe `PRODUCT.md` desde la plantilla. En «Restricciones», cada valor que
   no sea el de la plantilla lleva su porqué en una línea:
   - Mostrador, uso de pie o con prisa → objetivo táctil de 48 px.
   - Personas mayores → cuerpo de 17 px o más y letra mínima de 13 px.
   - Teléfono → ancho mínimo de 360 px.
   - Se usa sobre todo en el teléfono → diseño base «Teléfono primero»
     (`CONFIG.mobileFirst` en Stylelint).
   - Uso prolongado en entornos con poca luz → el tema oscuro es el de
     referencia.
4. Si el cambio mueve una restricción que el código ya usa (la escala de letra,
   el tamaño de los botones), dilo: hace falta un cambio en la piel
   (`/frontend-standards:skin`) o en el código.
5. Resume lo que quedó y las preguntas abiertas.

## Qué no hacer

- Inventar personas o datos de uso: lo que no se sabe queda como pregunta.
- Meter colores, tipografías o marca: eso es `DESIGN.md` (`/frontend-standards:skin`).
