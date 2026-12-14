// frontend-standards · preset de Stylelint para SCSS y los <style> de Vue.
//
// /frontend-standards:adopt lo copia a la raíz del proyecto, y desde ahí es del proyecto:
// ajusta CONFIG a sus rutas. Las reglas de diseño son errores; la salida es un
// `stylelint-disable-next-line <regla> -- <motivo>` que queda a la vista.
//
// Dependencias: stylelint stylelint-config-standard-scss
// stylelint-config-recommended-vue postcss-html

const CONFIG = {
  // Hojas que definen los tokens: ahí sí van valores literales.
  tokenSheets: ['src/assets/styles/settings/**/*.scss'],
  // La única hoja que declara las familias tipográficas.
  typographySheets: ['src/assets/styles/elements/_typography.scss'],
  // Prefijos de los tokens que piden las reglas.
  fontSize: '--font-size-',
  shadow: '--shadow-',
  radius: '--radius-',
};

// BEM: bloque, bloque__elemento, bloque--modificador.
const BEM =
  /^[a-z][a-z0-9]*(-[a-z0-9]+)*(__[a-z0-9]+(-[a-z0-9]+)*)?(--[a-z0-9]+(-[a-z0-9]+)*)?$/;
const token = (prefix) => new RegExp(`^var\\(${prefix}`);

export default {
  extends: [
    'stylelint-config-standard-scss',
    'stylelint-config-recommended-vue/scss',
  ],
  ignoreFiles: ['dist/**', 'dist-*/**', 'coverage/**', 'node_modules/**'],

  rules: {
    // ── Color: sólo variables de tema ─────────────────────────────────────
    'color-no-hex': [
      true,
      { message: 'Hex fuera de los tokens: usa una variable de tema.' },
    ],
    'color-named': [
      'never',
      { message: 'Un color con nombre no sigue al tema: usa un token.' },
    ],
    'declaration-property-value-disallowed-list': [
      { '/.+/': [/rgba?\(\s*\d/] },
      {
        message:
          'Un rgb() con números es tan fijo como un hex: usa una variable de tema.',
      },
    ],
    // Las variables de tema de Vuetify son tripletes con comas (`15,118,110`):
    // sólo funcionan en rgb()/rgba() con comas.
    'color-function-notation': 'legacy',
    'alpha-value-notation': 'number',
    // rgb() y rgba() son alias: los dos valen.
    'color-function-alias-notation': null,

    // ── Tipografía, profundidad y radios: sólo tokens ─────────────────────
    'property-disallowed-list': [
      ['font', 'font-family'],
      { message: 'Las familias se declaran en una sola hoja; aquí, hereda.' },
    ],
    'declaration-property-value-allowed-list': [
      {
        'font-size': [token(CONFIG.fontSize), 'inherit'],
        'box-shadow': ['none', /^0 0 0 /, token(CONFIG.shadow)],
        'border-radius': ['0', '50%', 'inherit', token(CONFIG.radius)],
      },
      {
        message: `Tamaño de letra, sombra y radio salen de sus tokens (var(${CONFIG.fontSize}…), var(${CONFIG.shadow}…), var(${CONFIG.radius}…)). Un anillo de foco «0 0 0 Npx» sí vale.`,
      },
    ],

    // ── Nombres ───────────────────────────────────────────────────────────
    'selector-class-pattern': [
      BEM,
      {
        message: 'Clases en kebab-case con BEM: bloque__elemento--modificador.',
      },
    ],
    'selector-pseudo-class-no-unknown': [
      true,
      { ignorePseudoClasses: ['deep', 'slotted', 'global'] },
    ],

    // ── Apagadas: cosmética que no dice nada de diseño ────────────────────
    // Dejarlas encendidas ahoga los errores de diseño entre avisos de líneas en
    // blanco; el formato es cosa de Prettier.
    'rule-empty-line-before': null,
    'declaration-empty-line-before': null,
    'comment-empty-line-before': null,
    'at-rule-empty-line-before': null,
    'scss/double-slash-comment-empty-line-before': null,
    'scss/dollar-variable-empty-line-before': null,
    'color-hex-length': null,
    // Chocan con los nombres de tokens y de Vuetify, o con BEM.
    'custom-property-pattern': null,
    'keyframes-name-pattern': null,
    'no-descending-specificity': null,
    'scss/dollar-variable-pattern': null,
    'scss/at-extend-no-missing-placeholder': null,
  },

  overrides: [
    {
      files: CONFIG.tokenSheets,
      rules: {
        'color-no-hex': null,
        'color-named': null,
        'declaration-property-value-disallowed-list': null,
        'declaration-property-value-allowed-list': null,
      },
    },
    {
      files: CONFIG.typographySheets,
      rules: { 'property-disallowed-list': null },
    },
  ],
};
