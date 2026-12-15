---
name: adopt
description: Adopta el estándar .claude/ de frontend-standards en un repo, nuevo o existente. Crea standard.json, CLAUDE.md, AGENTS.md, permisos, registros en docs/ y presets de lint, y trae las rules base. Úsala cuando pidan adoptar, aplicar o instalar frontend-standards en un proyecto, o preparar un repo nuevo con estas reglas.
---

# Adoptar el estándar

Deja un repo con esta estructura, sin pisar nada de lo que ya tiene:

```text
proyecto/
├── CLAUDE.md                 # 200 líneas o menos, siete secciones
├── CLAUDE.local.md           # opcional y personal (git-ignored)
├── AGENTS.md                 # para Codex y similares: remite a CLAUDE.md y a las rules
├── PRODUCT.md, DESIGN.md     # contexto de uso y piel (/frontend-standards:product, /frontend-standards:skin)
├── docs/                     # README, DECISIONS, TECH-DEBT, ISSUES y CHANGELOG
└── .claude/
    ├── settings.json         # permisos, atribución y el plugin
    ├── settings.local.json   # personal (git-ignored)
    ├── standard.json         # versión y conjuntos de rules
    └── rules/                # rules con paths: las del plugin y las propias (project)
```

Las plantillas están en `${CLAUDE_PLUGIN_ROOT}/templates/`; lo de cada stack
(preset de lint, scripts, secciones de `CLAUDE.md` y permisos), en
`${CLAUDE_PLUGIN_ROOT}/stacks/<stack>/`, y la versión del estándar, en
`${CLAUDE_PLUGIN_ROOT}/rules/base/standard.json`.

## Pasos

1. **Punto de partida.** Raíz de un repo git con el árbol limpio; si no lo está,
   pregunta. Si ya existe `.claude/standard.json` con
   `"estandar": "frontend-standards"`, el repo ya adoptó el estándar: usa
   `/frontend-standards:sync-rules`. Si existe sin esa marca, el repo sigue otro
   estándar: para y dilo. No se adopta encima de otro.
2. **Qué tiene el proyecto.** Corre
   `node "${CLAUDE_PLUGIN_ROOT}/skills/adopt/detect.mjs"` y sigue su salida en
   los pasos siguientes: el stack, los conjuntos, la configuración de Stylelint,
   el paquete del stack y lo que el proyecto ya tiene (linters, gestor de hooks
   de git y los nombres reales de sus scripts). Si `avisos` no está vacío, dilo
   antes de seguir; sin stack se adoptan sólo los conjuntos del núcleo.
3. **`.claude/standard.json`** desde la plantilla: la marca `estandar` tal
   cual, la versión de la base y los `conjuntos` de `detect.mjs` en `reglas`.
   Sin la marca, los hooks y `sync-rules` ignoran el proyecto. Si el typecheck
   del proyecto tarda más de un minuto, añade
   `"comprobaciones": { "typecheck": false }` para que el hook de cierre no lo
   corra.
4. **`.claude/settings.json`.** Sin él, copia la plantilla. Con él, une las
   listas `allow`, `ask` y `deny` sin quitar nada y enseña el resultado antes de
   escribirlo. Añade los `permisos` del paquete del stack a `allow`. En
   `extraKnownMarketplaces`, el repo de GitHub del plugin; si aún no está en
   GitHub, deja fuera ese bloque y `enabledPlugins`.
5. **`CLAUDE.md`.**
   - Sin él, créalo desde la plantilla: cada `{{stack: <sección>}}` con esa
     sección del `claude` del paquete del stack, y cada `{{…}}` con lo que dice
     el repo (los scripts con sus nombres reales). Lo que no sepas queda como
     pregunta en el reporte.
   - Con él, no lo reemplaces. Haz un mapa sección por sección (se queda, pasa
     a una rule propia, sobra porque ya lo dice una rule base o una herramienta)
     y pide confirmación antes de moverlo. Lleva el párrafo de la plantilla que
     dice qué rule manda si una propia y una base se contradicen. Tiene que
     quedar en 200 líneas o menos.
   - Añade `CLAUDE.local.md` al `.gitignore`.
6. **`AGENTS.md`** desde la plantilla, si no existe.
7. **Registros.** Crea en `docs/` los que falten de la plantilla. Si el proyecto
   ya lleva sus decisiones o su deuda en otro sitio, propón moverlas; no las
   dupliques.
8. **Lint.**
   - El linter del stack (`paquete.lint`). Sin su configuración en el
     proyecto, copia lo de `paquete.copia` y ajústalo a las rutas reales: en
     ESLint, su bloque `CONFIG` (módulos, archivo de tema, envoltorios de
     avisos y HTTP); en oxlint, `ignorePatterns` (lo generado) y un `override`
     por carpeta con lo que no puede importar, según el mapa de `CLAUDE.md`.
     Con una propia, compárala con el preset y propón cada regla que falte,
     una por una; no la reemplaces. Si `copia` está vacío, el stack aún no
     trae preset: se queda la del proyecto.
   - Igual con `${CLAUDE_PLUGIN_ROOT}/presets/stylelint.config.js`:
     `CONFIG.vue`, `CONFIG.themeTriplets` y `CONFIG.vendorClasses` como los da
     `stylelint` en la salida de `detect.mjs`, más los prefijos de otra
     librería que la hoja global ajuste; `CONFIG.mobileFirst` si `PRODUCT.md`
     dice «Teléfono primero»; y la hoja global, las de tokens, familias, `tools`
     y `utilities` en sus rutas reales. Las clases sin prefijo de la hoja global
     y los anchos escritos en un `@media` son deuda de la línea base, no se
     arreglan en la adopción. El preset pide stylelint-config-standard-scss 17
     o posterior; con una anterior, propón subirla.
   - Orden de imports: une `plugins` e `importOrder` de
     `${CLAUDE_PLUGIN_ROOT}/presets/prettier.imports.js` a la configuración de
     Prettier del proyecto; sin ella, cópialo como `prettier.config.js`. Desde
     ahí `prettier --check` falla en cada archivo desordenado: propón un cambio
     que sólo toca los imports del código fuente (`npx prettier --write` sobre
     esas carpetas), con su propio commit y antes de cualquier arreglo, y
     córrelo sólo con confirmación.
   - `tsconfig`: si le falta `strict` o `verbatimModuleSyntax`, propón
     encenderlos. Los errores de tipos que aparezcan cuentan en la línea base.
   - Une los scripts de `paquete.scripts` sin pisar los que existen ni repetir
     uno que ya hace lo mismo con otro nombre (`lint:css` y `lint:styles`). Su
     bloque de `lint-staged` sólo si el proyecto no tiene gestor de hooks de git
     (`hooksDeGit`); si tiene husky o lefthook, propón lo que falte en el suyo.
     Lista las dependencias que faltan e instálalas sólo con confirmación.
9. **Rules base:** `node "${CLAUDE_PLUGIN_ROOT}/skills/sync-rules/sync.mjs" --aplicar`.
   Si informa choques de nombre, para y pregunta. Después compara cada rule
   propia con las de la base que cubren sus mismos archivos: donde se
   contradicen, manda la propia. Enseña cada diferencia y, con confirmación,
   anótala en `docs/DECISIONS.md` con las dos rules nombradas. Una rule base no
   se edita en el proyecto.
10. **Línea base.** Corre los scripts de `proyecto.scripts` (lint, estilos,
    tipos y código muerto, con sus nombres reales) y copia los números a
    `docs/TECH-DEBT.md`, con esos mismos nombres en «Cómo se mide». El de código
    muerto (`lint:dead`, knip) no entra en `verify` hasta que llegue a cero.
    No arregles nada en este cambio: la adopción y los arreglos van en cambios
    separados.
11. **CI.** Si el repo tiene CI, propón los dos pasos de
    `${CLAUDE_PLUGIN_ROOT}/templates/ci.yml` que comprueban el tope de
    `CLAUDE.md` y los `paths` de las rules; si no tiene, propón la plantilla
    entera.
12. **Lo que sigue.** Si faltan `PRODUCT.md` o `DESIGN.md`, propón
    `/frontend-standards:product` y después `/frontend-standards:skin`. Si el
    proyecto ya tiene hooks propios de Claude que formatean o lintean, propón
    apagar en `comprobaciones` los del plugin que repiten (`formato`, `lint`,
    `typecheck`).

## Reporte

Las secciones de `AGENTS.md` (Cambios, Criterios de aceptación, Verificación,
Fuera de alcance), más el mapa de secciones del `CLAUDE.md` si ya existía.
Ningún commit sin confirmación explícita (`/frontend-standards:ship`).

## Qué no hacer

- Reemplazar un `CLAUDE.md`, la configuración de un linter o un `settings.json`
  que ya existen.
- Arreglar en la adopción los errores de lint que aparecen: van a
  `docs/TECH-DEBT.md`.
- Inventar el stack, los comandos o la estructura: se leen del repo.
