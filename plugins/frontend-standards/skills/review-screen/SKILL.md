---
name: review-screen
description: Revisa una pantalla contra las rules de frontend-standards antes de darla por buena (lint, los dos temas, anchos, teclado, estados, jerarquía de acciones, color por rol y contraste) y reporta cada punto con su evidencia. Úsala cuando pidan revisar, auditar o dar por terminada una pantalla, o antes de cerrar un cambio de interfaz.
---

# Revisar una pantalla

Reporta lo que encuentras con evidencia; no arregles nada salvo que te lo
pidan. Las reglas son las del conjunto `ux` en `.claude/rules/` (cabecera
`# conjunto: ux`), y la piel, `.claude/rules/skin.md`.

## Pasos

1. **Ubica la pantalla:** su ruta, su página y los componentes que usa. Lee
   `PRODUCT.md` para los anchos, el objetivo táctil y la letra mínima.
2. **Lo que verifican las herramientas:** los scripts de lint del código y de
   los estilos y el de tipos del proyecto (`npm run lint`, `npm run lint:styles`
   y `npm run typecheck`, o como se llamen ahí) sobre lo tocado. Lo que ya pasa
   ahí no se vuelve a revisar a mano.
3. **Mírala en un navegador** (Playwright o el navegador disponible), con
   capturas en tema claro y oscuro y al ancho más angosto y al más ancho de
   `PRODUCT.md`. Mira las capturas tú mismo antes de opinar.
4. **Recorre la lista:**

   | Punto                                                                  | Rule         |
   | ---------------------------------------------------------------------- | ------------ |
   | Encabezado único, con su icono y su contexto; sin controles prohibidos | `pages.md`   |
   | Barra con lo que vale para toda la pantalla; un bloque por grupo       | `pages.md`   |
   | Como mucho una acción principal por barra, tarjeta o diálogo           | `buttons.md` |
   | Lo destructivo al final, separado y con confirmación                   | `buttons.md` |
   | Una sola cifra destacada; el color de estado sólo para estado          | `color.md`   |
   | Contraste AA en los dos temas                                          | `color.md`   |
   | Nada se corta, se encima ni se desborda; la letra no baja del mínimo   | `type.md`    |
   | Primera carga con esqueleto; al actualizar, la pantalla no salta       | `states.md`  |
   | Vacío y error en su bloque, con qué hacer                              | `states.md`  |
   | Todo con teclado, foco visible y objetivo táctil                       | `access.md`  |
   | Textos con verbo y sin texto técnico; fechas formateadas               | `voice.md`   |

   Para los estados, fuerza la API vacía, con error y lenta (la API simulada del
   E2E sirve).

5. **Reporta** en una tabla: punto, ✅ o ❌, evidencia (captura, archivo y
   línea, salida del comando) y la rule. Lo que no pudiste comprobar va como
   «no verificado» con el motivo. Al final, los arreglos propuestos en orden de
   impacto.
