---
name: card-levels
description: Clasifica los campos de una entidad en niveles N1 a N4 u Oculto y enseña la tabla antes de diseñar o cambiar su tarjeta. Úsala cuando pidan una tarjeta, una rejilla o un listado en tarjetas, o cuando una tarjeta existente se vea cargada.
---

# Niveles de una tarjeta

Una tarjeta se entiende en 2 o 3 segundos: qué es, en qué estado está y qué se
puede hacer. Esta skill decide qué entra antes de escribir código. Las reglas
están en `.claude/rules/cards.md`.

## Pasos

1. **Lista los campos** de la entidad desde su tipo, su servicio o la respuesta
   de la API, sin inventar ninguno.
2. **Clasifica cada campo:**

   | Nivel  | Qué lleva                                               | Cuántos |
   | ------ | ------------------------------------------------------- | ------- |
   | N1     | El nombre y el único valor que justifica la tarjeta     | 1–2     |
   | N2     | Lo que cambia la decisión: estado, categoría, tendencia | 2–4     |
   | N3     | Soporte: descripción corta, etiquetas, fecha relativa   | 0–3     |
   | N4     | Una acción visible, o la tarjeta entera como enlace     | 0–1     |
   | Oculto | Ids, horas exactas, vacíos, historiales, demás acciones | —       |
   - Si un campo cabe en dos niveles, va al más bajo.
   - Si hay más de dos candidatos a N1, se queda uno y los demás bajan.
   - La prueba: en una rejilla de 20 tarjetas, ¿el dato sirve para comparar o
     para decidir? Si no, se oculta.

3. **Enseña la tabla** (campo, nivel y una línea de porqué) y espera el visto
   bueno antes de implementar.
4. **Implementa** con la tabla aprobada:
   - El valor antes que la etiqueta, a lo más tres tamaños y dos pesos.
   - Los cuatro estados: con datos, cargando (el esqueleto repite los niveles),
     vacía y con error.
   - Un N1 o N2 sin dato dice «Sin datos»; un N3 vacío no se pinta.
   - La tarjeta entera es el enlace si sólo abre el detalle. Lo destructivo,
     nunca en la tarjeta.
5. **Comprueba** una rejilla con datos reales o de prueba largos (nombres
   largos, cifras grandes, campos vacíos) en los dos temas y en el ancho más
   angosto de `PRODUCT.md`.
