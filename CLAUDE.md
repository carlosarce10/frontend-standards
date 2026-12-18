# frontend-standards (el plugin)

Repo del marketplace `frontend-standards` y de su único plugin, del mismo
nombre: rules, skills, hooks, presets y plantillas para los proyectos personales
de frontend. Este archivo es para trabajar en el plugin; lo que reciben los
proyectos está en `plugins/frontend-standards/`.

## Estructura

```
.claude-plugin/marketplace.json   # el catálogo: un plugin, source ./plugins/frontend-standards
plugins/frontend-standards/
├── .claude-plugin/plugin.json    # nombre y versión del plugin
├── rules/base/<conjunto>/        # las rules de cada conjunto; standard.json (versión y conjuntos)
├── skills/<nombre>/SKILL.md      # una skill por carpeta, con sus scripts al lado
├── hooks/                        # hooks.json, format.mjs, verify.mjs, common.mjs
├── stacks/<stack>/               # stack.json, preset del linter, scripts y secciones de CLAUDE.md
├── presets/                      # Stylelint, orden de imports y knip, comunes a todos los stacks
└── templates/                    # lo que adopt copia a un proyecto, sin nada de un stack
tests/                            # node:test; fixtures/ para los presets
docs/                             # DECISIONS.md, ISSUES.md y CHANGELOG.md
.github/workflows/ci.yml          # npm ci y npm test, con Node 22 y 24
```

## Comandos

- `npm test`: todas las pruebas. Las de los presets piden `npm install` antes.
- `npm run validate`: `claude plugin validate` del marketplace y del plugin.

## Reglas para cambiar el plugin

- **Nada de un trabajo ni de un cliente.** Ningún nombre, marca, color,
  componente o identificador que no sea mío. `structure.test.mjs` busca las
  palabras de `tests/forbidden-words.local.txt`, una por línea; ese archivo no
  se sube.
- **Las rules hablan de roles.** Nunca un color, una familia ni un valor de la
  piel de un proyecto. Lo que cambia de un proyecto a otro se lee de
  `PRODUCT.md` o de `DESIGN.md`.
- **Toda rule lleva `paths`**, mide 60 líneas o menos y lleva la cabecera de
  su conjunto:
  `# conjunto: <c> · viene de frontend-standards (rules/base); se cambia allí, no aquí`.
  Se copian planas a `.claude/rules/`, así que ningún nombre se repite entre
  conjuntos. Una regla que una herramienta puede verificar va al preset de
  lint, y la rule sólo la nombra.
- **Un procedimiento con pasos es una skill**, no una rule. Una skill referencia
  sus archivos con `${CLAUDE_PLUGIN_ROOT}` o `${CLAUDE_SKILL_DIR}`.
- **Versión:** cualquier cambio que deba llegar a los proyectos sube la
  `version` en `plugins/frontend-standards/.claude-plugin/plugin.json` y en
  `rules/base/standard.json` a la vez (la prueba lo exige), con su entrada en
  `docs/CHANGELOG.md`.
- **Decisiones:** una decisión de diseño del plugin va a `docs/DECISIONS.md`
  como `E-<n>`, con su porqué y lo descartado.
- **Pendientes:** lo que encuentres y no arregles en el cambio en curso va a
  `docs/ISSUES.md` como `I-<n>`, en ese mismo cambio.
- **Un preset que cambia** lleva su caso en `tests/fixtures/preset-app/` (el
  de oxlint, en `preset-react-app/`) y su aserción en `tests/presets.test.mjs`
  (`presets-react.test.mjs`).
- **Los scripts no tienen dependencias:** sólo Node 22 o posterior, para que
  corran en cualquier proyecto.

## Git

Commits sólo con confirmación explícita, Conventional Commits en inglés y sólo
el asunto, sin líneas de atribución.
