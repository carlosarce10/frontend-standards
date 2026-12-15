---
# conjunto: common · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/*.{ts,tsx,mts,cts,js,jsx,mjs,cjs,vue}'
  - '**/*.{scss,css}'
---

# Código: imports y limpieza

## Imports

- **Un import relativo no sale de su módulo** (o de su funcionalidad): lo de
  fuera va con el alias `@/`. Si el stack prohíbe además subir con `../`, lo
  dice su rule y lo exige su linter.
- **Se importa del archivo que define, nunca de un barril.** Un `index.ts` que
  sólo re-exporta obliga al empaquetador a cargar y transformar todo lo que
  re-exporta, y esconde de dónde viene cada cosa. Un `index.ts` que define algo
  propio no es un barril. El linter rechaza los re-exports, o al menos los
  `export *`; el resto lo ve la revisión.
- **`import type` para lo que sólo es tipo.** Lo exige el compilador con
  `verbatimModuleSyntax` (`typescript.md`).
- **Orden: paquetes, después `@/` y después relativos**, sin líneas en blanco
  entre grupos; dentro de las llaves, los nombres en orden con los `type` al
  final, y los imports repetidos de un mismo archivo, unidos. Lo pone Prettier
  con su plugin de orden de imports; no se ordena a mano. Un import sin nombres
  (`import './main.scss'`) no se mueve.
- **Un paquete envuelto se importa sólo desde su envoltorio** (avisos, cliente
  HTTP, fechas): la lista vive en la configuración del linter, con el
  envoltorio y el motivo.
- **Sin ciclos entre módulos:** si dos se necesitan, lo común sube a la capa
  compartida.

## Limpieza

- **Sin código comentado:** lo borrado vive en git.
- **Sin `console` en el código de la app**; lo rechaza el linter. Un error que
  la persona debe ver va al sistema de avisos del proyecto; uno que no, se
  relanza con `{ cause }` hasta quien lo maneja. Las pruebas y los scripts sí
  pueden escribir en la consola.
- **Sin código muerto:** archivos, exports y dependencias que nadie usa.
  `npm run lint:dead` (knip) los cuenta y el número vive en
  `docs/TECH-DEBT.md`, donde sólo baja. Entra en `verify` cuando llega a cero.
- **Un `TODO` lleva el ID de su entrada en `docs/ISSUES.md`**:
  `// TODO(I-12): <qué falta>`. Sin entrada, no hay `TODO`: o se hace ahora o
  se registra.
- **Saltarse una regla de lint lleva el motivo a la vista**, con la regla
  nombrada y sólo para la línea siguiente:
  `// eslint-disable-next-line <regla> -- <motivo>` y, en estilos,
  `/* stylelint-disable-next-line <regla> -- <motivo> */`. Nunca un archivo
  entero. Stylelint rechaza el que no lleva motivo, y una excepción que ya no
  hace falta se quita.
