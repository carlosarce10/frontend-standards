---
name: adopt
description: Adopta el estándar .claude/ de frontend-standards en un repo, nuevo o existente. Crea standard.json, CLAUDE.md, AGENTS.md, permisos, registros en docs/ y presets de lint, y trae las rules base. Úsala cuando pidan adoptar, aplicar o instalar frontend-standards en un proyecto, o preparar un repo nuevo con estas reglas.
---

# Adoptar el estándar

Deja un repo con esta estructura, sin pisar nada de lo que ya tiene:

```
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

Las plantillas están en `${CLAUDE_PLUGIN_ROOT}/templates/` y la versión del
estándar, en `${CLAUDE_PLUGIN_ROOT}/rules/base/standard.json`.

## Pasos

1. **Punto de partida.** Raíz de un repo git con el árbol limpio; si no lo está,
   pregunta. Si ya existe `.claude/standard.json` con
   `"estandar": "frontend-standards"`, el repo ya adoptó el estándar: usa
   `/frontend-standards:sync-rules`. Si existe sin esa marca, el repo sigue otro
   estándar: para y dilo. No se adopta encima de otro.
2. **Conjuntos.** Lee `package.json`: `common` y `ux` van siempre que haya
   interfaz; `vue` si está `vue`; `vuetify` si está `vuetify`; `typescript` si
   está `typescript`; `playwright` si está `@playwright/test`. Si el stack no
   tiene conjunto (React, por ejemplo), dilo y adopta sólo los que apliquen.
3. **`.claude/standard.json`** desde la plantilla: la marca `estandar` tal
   cual, la versión de la base y los conjuntos elegidos en `reglas`. Sin la
   marca, los hooks y `sync-rules` ignoran el proyecto. Si el typecheck del proyecto tarda más de un
   minuto, añade `"comprobaciones": { "typecheck": false }` para que el hook de
   cierre no lo corra.
4. **`.claude/settings.json`.** Sin él, copia la plantilla. Con él, une las
   listas `allow`, `ask` y `deny` sin quitar nada y enseña el resultado antes de
   escribirlo. En `extraKnownMarketplaces`, el repo de GitHub del plugin; si aún
   no está en GitHub, deja fuera ese bloque y `enabledPlugins`.
5. **`CLAUDE.md`.**
   - Sin él, créalo desde la plantilla y llena cada `{{…}}` con lo que dice el
     repo: stack, scripts y carpetas reales. Lo que no sepas queda como
     pregunta en el reporte.
   - Con él, no lo reemplaces. Haz un mapa sección por sección (se queda, pasa
     a una rule propia, sobra porque ya lo dice una rule base o una herramienta)
     y pide confirmación antes de moverlo. Tiene que quedar en 200 líneas o
     menos.
   - Añade `CLAUDE.local.md` al `.gitignore`.
6. **`AGENTS.md`** desde la plantilla, si no existe.
7. **Registros.** Crea en `docs/` los que falten de la plantilla. Si el proyecto
   ya lleva sus decisiones o su deuda en otro sitio, propón moverlas; no las
   dupliques.
8. **Lint.**
   - Sin `eslint.config.*`, copia `${CLAUDE_PLUGIN_ROOT}/presets/eslint.config.js`
     y ajusta su bloque `CONFIG` a las rutas reales (módulos, archivo de tema,
     envoltorios de avisos y HTTP). Con uno propio, compáralo con el preset y
     propón cada regla que falte, una por una; no lo reemplaces.
   - Igual con `${CLAUDE_PLUGIN_ROOT}/presets/stylelint.config.js`.
   - Une los scripts y el `lint-staged` de
     `${CLAUDE_PLUGIN_ROOT}/templates/package-scripts.json` sin pisar los que
     existen, y lista las dependencias que faltan. Instálalas sólo con
     confirmación.
9. **Rules base:** `node "${CLAUDE_PLUGIN_ROOT}/skills/sync-rules/sync.mjs" --aplicar`.
   Si informa choques, para y pregunta.
10. **Línea base.** Corre `lint`, `lint:styles` y `typecheck` y copia los
    números a `docs/TECH-DEBT.md`. No arregles nada en este cambio: la
    adopción y los arreglos van en cambios separados.
11. **CI.** Si el repo tiene CI, propón los dos pasos de
    `${CLAUDE_PLUGIN_ROOT}/templates/ci.yml` que comprueban el tope de
    `CLAUDE.md` y los `paths` de las rules; si no tiene, propón la plantilla
    entera.
12. **Lo que sigue.** Si faltan `PRODUCT.md` o `DESIGN.md`, propón
    `/frontend-standards:product` y después `/frontend-standards:skin`.

## Reporte

Las secciones de `AGENTS.md` (Cambios, Criterios de aceptación, Verificación,
Fuera de alcance), más el mapa de secciones del `CLAUDE.md` si ya existía.
Ningún commit sin confirmación explícita (`/frontend-standards:ship`).

## Qué no hacer

- Reemplazar un `CLAUDE.md`, un `eslint.config.*` o un `settings.json` que ya
  existen.
- Arreglar en la adopción los errores de lint que aparecen: van a
  `docs/TECH-DEBT.md`.
- Inventar el stack, los comandos o la estructura: se leen del repo.
