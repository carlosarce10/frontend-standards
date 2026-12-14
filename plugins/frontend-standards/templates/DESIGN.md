---
name: { { Nombre del proyecto } }
description: { { La piel en una línea: marca, carácter, para quién } }
source:
  { { El único archivo con valores de color, p. ej. src/plugins/vuetify.ts } }
colors:
  light:
    primary: '{{#hex}}'
    on-primary: '{{#hex}}'
    background: '{{#hex}}'
    surface: '{{#hex}}'
    on-surface: '{{#hex}}'
    success: '{{#hex}}'
    warning: '{{#hex}}'
    error: '{{#hex}}'
    info: '{{#hex}}'
  dark:
    primary: '{{#hex}}'
    on-primary: '{{#hex}}'
    background: '{{#hex}}'
    surface: '{{#hex}}'
    on-surface: '{{#hex}}'
    success: '{{#hex}}'
    warning: '{{#hex}}'
    error: '{{#hex}}'
    info: '{{#hex}}'
roles:
  action: primary
  structure: '{{token}}'
  highlight: '{{token o clase}}'
neutrals:
  text: 0.87
  medium: 0.7
  muted: 0.6
  disabled: 0.38
  border: 0.12
  subtle: 0.05
typography:
  display: '{{Familia}}'
  body: '{{Familia}}'
  scale:
    xs: '{{px}}'
    sm: '{{px}}'
    base: '{{px}}'
    lg: '{{px}}'
    xl: '{{px}}'
    2xl: '{{px}}'
    3xl: '{{px}}'
radius:
  sm: '{{px}}'
  md: '{{px}}'
  lg: '{{px}}'
  pill: 999px
shadow: '{{none, o los niveles sm y md}}'
motion:
  fast: 120ms
  exit: 140ms
  base: 180ms
  surface: 240ms
---

# Piel · {{Nombre del proyecto}}

{{Dos o tres frases sobre el carácter de la piel y de dónde sale: la marca, el
manual de identidad o la referencia.}} Los valores de arriba los copia el
archivo de tokens; si no cuadran, manda el archivo de tokens y este documento se
corrige.

## Roles

| Rol               | Token o clase                         | Uso                                  |
| ----------------- | ------------------------------------- | ------------------------------------ |
| Acción principal  | `{{primary}}`                         | `color="{{primary}}" variant="flat"` |
| Acción secundaria | `{{primary}}` tonal                   | Junto a la principal                 |
| Estructura        | `{{…}}`                               | Menú, barra, marco                   |
| Cifra destacada   | `{{…}}`                               | Una por pantalla                     |
| Estado            | `success`, `warning`, `error`, `info` | Sólo estado                          |

## Componentes de la casa

| Rol                  | Componente en este proyecto           |
| -------------------- | ------------------------------------- |
| Encabezado de página | `{{PageHeader}}`                      |
| Barra de la pantalla | `{{PageToolbar}}`                     |
| Bloque de contenido  | `{{SectionCard}}`                     |
| Panel de detalle     | `{{DetailPanel}}`                     |
| Vacío o error        | `{{EmptyState}}`                      |
| Confirmación         | `{{ConfirmDialog}}`                   |
| Fecha y periodo      | `{{DateField}}`, `{{DateRangeField}}` |

## Contraste

Comprobado con `contrast.mjs` (skill `/frontend-standards:skin`) el {{fecha}}: {{n}} de {{n}}
pares llegan a AA en los dos temas. Los pares están en `docs/contrast-pairs.json`.

## Diferencias deliberadas

| Aquí  | Lo que dirían las rules de `frontend-standards` | Por qué (ID en `docs/DECISIONS.md`) |
| ----- | ----------------------------------------------- | ----------------------------------- |
| {{…}} | {{…}}                                           | {{D-n}}                             |
