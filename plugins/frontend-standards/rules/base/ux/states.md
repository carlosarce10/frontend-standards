---
# conjunto: ux · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/*.{vue,tsx,jsx,svelte}'
  - '**/{queries,services,composables,hooks}/**'
---

# Carga, datos y errores

- La primera carga de un bloque muestra un esqueleto con la forma de lo que
  viene, nunca «Cargando…» ni «0 resultados». Sale sólo si la carga tarda más de
  200 ms, y entonces se queda al menos 400 ms para no parpadear.
- Al volver a pedir datos (actualizar, cambiar el periodo o la página), lo que
  ya está se queda a la vista, atenuado o con una barra fina. Ningún esqueleto
  hace saltar la pantalla.
- Lo que se visita seguido sale al instante de la caché y se revalida detrás.
  Al cambiar un filtro, lo anterior se queda atenuado hasta que llega lo nuevo.
- Sólo es optimista lo reversible y de bajo riesgo, como un favorito o un orden.
  Nunca pagos, permisos ni nada que mueva dinero o inventario. Si falla, se
  revierte y se avisa.
- Un dato que cambia durante el día se actualiza solo mientras la pantalla está
  a la vista. Entonces no lleva botón «Actualizar» y dice la hora de los datos.
- Un error dice qué pasó y qué hacer, en el idioma de la interfaz. Nunca enseña
  el texto técnico de la librería («Request failed with status code 500»).
- El error de un campo se queda en el campo, y el de un formulario, en el
  formulario. Un aviso que no pide nada aparece y se va solo.
- Toda acción cierra el ciclo: confirma el resultado, actualiza lo afectado y
  deja la pantalla en un estado útil.
- Si una actualización falla, los datos que ya estaban se quedan y el aviso sale
  una sola vez, no en cada reintento.
