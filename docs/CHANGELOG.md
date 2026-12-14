# Cambios

Una entrada por versión del plugin, la más reciente arriba.

## Sin publicar · 0.2.0

- El plugin pasa a llamarse `frontend-standards` (E-14): skills
  `/frontend-standards:<skill>`, cabecera de rules `viene de frontend-standards`
  e instalación con `frontend-standards@frontend-standards`.
- El `.claude/standard.json` de un proyecto lleva
  `"estandar": "frontend-standards"`. Sin esa marca, los hooks no actúan y
  `sync-rules` se niega, así que un repo de otro estándar con el mismo archivo
  queda fuera. El README instala el plugin por proyecto (E-15).
- Un núcleo sin framework y un paquete por stack en `stacks/` (E-16): `vue`
  trae el preset de ESLint, sus scripts y sus secciones de `CLAUDE.md`;
  `react`, sus scripts y sus secciones. `adopt` corre `detect.mjs` para saber
  el stack, los conjuntos y lo que el proyecto ya tiene (linters, gestor de
  hooks de git y los nombres de sus scripts), y la plantilla de `CLAUDE.md`
  deja huecos que llena el paquete.

## 2026-12-10 · 0.1.0 · Primera versión

- El estándar `.claude/` para proyectos personales: plantillas de `CLAUDE.md`,
  `AGENTS.md`, `settings.json` y `standard.json`, y rules planas con `paths` y
  su conjunto en la cabecera (E-1).
- 21 rules en seis conjuntos: `common` (2), `ux` (11), `vue` (5), `vuetify` (1),
  `typescript` (1) y `playwright` (1) (E-13).
- Skills `adopt`, `sync-rules`, `product`, `skin`, `card-levels`,
  `review-screen` y `ship`, y hooks de formato y de lint que sólo actúan en
  repos adoptados (E-11).
- Presets de ESLint y Stylelint probados con ESLint 10, Stylelint 18 y
  TypeScript 6.0.
