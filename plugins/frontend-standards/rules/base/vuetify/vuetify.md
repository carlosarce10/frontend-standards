---
# conjunto: vuetify · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/*.vue'
  - '**/plugins/vuetify.{ts,js}'
  - '**/tests/unit/**'
  - '**/styles/**/*.{scss,css}'
---

# Vuetify

- Vuetify 3 es la única librería de componentes. La única excepción es Chart.js,
  y sólo para gráficas.
- Las variantes, densidades y colores por defecto viven en los `defaults` del
  plugin de Vuetify, y un componente no los repite. Si uno necesita otra cosa,
  la declara con su motivo.
- El tema claro y el oscuro se definen en un solo archivo, el único con valores
  de color. Se leen con `useTheme().global.current`. La elección de la persona
  vive en un store y se cambia por él, para que se guarde.
- El color se pone en la plantilla por nombre de token (`color="primary"`,
  `color="error"`), nunca con la paleta Material (`grey-lighten-1`,
  `text-red`); ESLint la rechaza. Un color que no aplica es `undefined`, no
  `'default'` ni `'grey'`.
- Vuetify trae su CSS sin capa (`$layers: false`), y eso le gana a cualquier
  `@layer` propia. Si la hoja global usa capas (`itcss.md`), se enciende
  `$layers: true` en las settings de Sass de Vuetify y su capa va primera
  (`@layer vuetify, settings, generic, …;`). Si no, la hoja no usa `@layer`.
- La hoja global ajusta una clase de Vuetify (`v-`) sólo si no hay un default,
  una prop o una variable de Sass para lo mismo, en un parcial de
  `components/` y con `v-` en `CONFIG.vendorClasses` de Stylelint.
- Los textos de Vuetify salen de su locale `es`.
- Los formularios usan `v-form` con `:rules` del archivo de reglas compartido,
  sin vee-validate ni Yup mientras sean cortos.
- Los iconos vienen de `@mdi/js` (SVG, sólo los que se usan), no de la fuente
  completa.
- Todo `v-pagination` lleva `:total-visible`: sin tope pinta un botón por
  página.
- Las celdas de `v-data-table` se nombran con punto (`#item.name`), y ESLint lo
  permite.
- Un `v-html` sólo admite contenido saneado, con su motivo escrito.
- La instancia de Vuetify de las pruebas usa el tema, el locale y los defaults
  reales de la app, que exporta su plugin.
