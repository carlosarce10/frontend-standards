// frontend-standards · preset de Stylelint para SCSS y CSS, en cualquier stack.
//
// /frontend-standards:adopt lo copia a la raíz del proyecto, y desde ahí es del
// proyecto: ajusta CONFIG a sus rutas y a su stack. Las reglas de diseño son
// errores; la salida es un `stylelint-disable-next-line <regla> -- <motivo>` que
// queda a la vista.
//
// Dependencias: stylelint stylelint-config-standard-scss (17 o posterior: trae
// stylelint-scss 7, con scss/selector-class-pattern); con CONFIG.vue, además
// stylelint-config-recommended-vue postcss-html
//
// Exporta CONFIG y la función que arma la configuración: así
// stylelint.bemit.config.js mide la deuda de bemit con este mismo archivo
// cuando la persona decide dejarlo apagado hasta pagarla.

export const CONFIG = {
  // El proyecto adopta el conjunto `bemit` (con Sass): la hoja global lleva el
  // prefijo de su capa y los anchos de un @media viven en los mixins de tools/.
  // Sin él no hay capas ni mixins que pedir; BEM, sin #id y sin !important
  // siguen.
  bemit: true,
  // La hoja global (ITCSS): toda clase que define lleva el prefijo de su capa.
  globalSheets: ['src/assets/styles/**/*.scss'],
  // Hojas que definen los tokens: ahí sí van valores literales.
  tokenSheets: ['src/assets/styles/settings/**/*.scss'],
  // Los mixins: el único sitio con anchos y altos en un @media.
  toolsSheets: ['src/assets/styles/tools/**/*.scss'],
  // Las utilidades: el único sitio donde vale !important.
  utilitySheets: ['src/assets/styles/utilities/**/*.scss'],
  // La hoja que da a cada etiqueta su familia: la única con `font` y con
  // familias por su nombre.
  typographySheets: ['src/assets/styles/elements/_typography.scss'],
  // Prefijos de los tokens que piden las reglas.
  fontSize: '--font-size-',
  // Las familias, por rol (`--font-display`, `--font-body`): fuera de la hoja
  // de tipografía, un componente toma la suya por su token.
  fontFamily: '--font-',
  shadow: '--shadow-',
  radius: '--radius-',
  // El proyecto tiene componentes .vue: lee sus <style> y admite :deep() y
  // :slotted().
  vue: true,
  // Las variables de tema son tripletes con comas (`15,118,110`), como las de
  // Vuetify: sólo funcionan en rgb()/rgba() con comas y el alfa en número. Sin
  // ellos, vale la notación moderna de stylelint-config-standard.
  themeTriplets: true,
  // Prefijos de las clases de la librería de componentes que la hoja global
  // puede ajustar (`v-` en Vuetify). Vacío si no hay librería.
  vendorClasses: ['v-'],
  // PRODUCT.md dice «Teléfono primero»: los mixins sólo suman con min-width.
  mobileFirst: false,
};

// BEM: bloque, bloque__elemento, bloque--modificador.
const NAME = '[a-z0-9]+(?:-[a-z0-9]+)*';
const BEM = new RegExp(
  `^[a-z][a-z0-9]*(?:-[a-z0-9]+)*(?:__${NAME})?(?:--${NAME})?$`,
);
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Anchos y altos en un @media: fuera de los mixins de tools/, ninguno.
const SIZE_FEATURES = /^(?:min-|max-)?(?:width|height)$/;
// Un token, o un calc(), clamp(), min() o max() que parte de uno
// (`calc(var(--radius-md) - 2px)`): el valor sigue al token.
const token = (prefix) =>
  new RegExp(`^(?:var\\(${prefix}|(?:calc|clamp|min|max)\\(.*var\\(${prefix})`);
// Una familia es un token entero (`var(--font-display)`), y no uno de tamaño
// cuando su prefijo empieza igual (`--font-size-`).
const family = ({ fontFamily, fontSize }) =>
  new RegExp(
    `^var\\(${fontFamily}${
      fontSize.startsWith(fontFamily)
        ? `(?!${fontSize.slice(fontFamily.length)})`
        : ''
    }[\\w-]+\\)$`,
  );

export default stylelintConfig(CONFIG);

/** La configuración de Stylelint para un CONFIG. */
export function stylelintConfig(config) {
  // En la hoja global, con el prefijo de su capa: o- objeto, l- marco de la
  // app o de la página, c- componente, u- utilidad, is-/has- estado.
  const VENDOR = config.vendorClasses.length
    ? `|(?:${config.vendorClasses.map(escape).join('|')})[\\w-]+`
    : '';
  // Tamaño, sombra y radio salen de sus tokens en todas las hojas; la familia,
  // en todas menos la de tipografía.
  const tokenValues = {
    'font-size': [token(config.fontSize), 'inherit'],
    // El anillo de foco, por fuera o por dentro del borde.
    'box-shadow': ['none', /^(?:inset )?0 0 0 /, token(config.shadow)],
    'border-radius': ['0', '50%', 'inherit', token(config.radius)],
  };
  const allowedMessage = {
    message: `Tamaño de letra, familia, sombra y radio salen de sus tokens (var(${config.fontSize}…), var(${config.fontFamily}<rol>), var(${config.shadow}…), var(${config.radius}…)); el tamaño, la sombra y el radio, también dentro de un calc() o un clamp(). Un anillo de foco «0 0 0 Npx», con o sin inset, sí vale.`,
  };
  const PREFIXED = new RegExp(
    `^(?:[ocl]-${NAME}(?:__${NAME})?(?:--${NAME})?|u-${NAME}|(?:is|has)-${NAME}${VENDOR})$`,
  );
  return {
    extends: [
      'stylelint-config-standard-scss',
      ...(config.vue ? ['stylelint-config-recommended-vue/scss'] : []),
    ],
    ignoreFiles: ['dist/**', 'dist-*/**', 'coverage/**', 'node_modules/**'],
    // Saltarse una regla lleva su motivo (`-- <motivo>`), y una excepción que ya
    // no hace falta se quita (code.md).
    reportDescriptionlessDisables: true,
    reportNeedlessDisables: true,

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
      // Tripletes de tema: rgb()/rgba() con comas, y los dos alias valen.
      ...(config.themeTriplets && {
        'color-function-notation': 'legacy',
        'alpha-value-notation': 'number',
        'color-function-alias-notation': null,
      }),

      // ── Tipografía, profundidad y radios: sólo tokens ─────────────────────
      'property-disallowed-list': [
        ['font'],
        {
          message:
            'El atajo font reinicia el tamaño y el interlineado: va sólo en la hoja de tipografía. Aquí, font-family con su token y cada propiedad por separado.',
        },
      ],
      'declaration-property-value-allowed-list': [
        {
          ...tokenValues,
          'font-family': [family(config), 'inherit'],
        },
        allowedMessage,
      ],

      // ── Nombres y especificidad (bem.md) ──────────────────────────────────
      // La regla del núcleo ya no resuelve el anidado (`&__elemento`); la de
      // stylelint-scss sí. Fuera de la hoja global (estilos de un componente),
      // BEM con o sin prefijo.
      'selector-class-pattern': null,
      'scss/selector-class-pattern': [
        BEM,
        {
          resolveNestedSelectors: true,
          message:
            'Clase fuera de BEM en kebab-case: bloque__elemento--modificador, y un elemento no tiene elementos.',
        },
      ],
      'selector-max-id': 0,
      'declaration-no-important': true,

      // ── Puntos de quiebre (responsive.md) ─────────────────────────────────
      // Fuera de tools/ no hay anchos que escribir: la notación sólo cuenta allí.
      'media-feature-range-notation': null,
      ...(config.bemit && {
        'media-feature-name-disallowed-list': [
          [SIZE_FEATURES],
          {
            message:
              'Un punto de quiebre va con un mixin de tools (`@include from(md)`), no con un ancho en el @media.',
          },
        ],
      }),
      // :global() es de <style scoped> y de CSS Modules; :deep() y :slotted(),
      // sólo de Vue.
      'selector-pseudo-class-no-unknown': [
        true,
        {
          ignorePseudoClasses: [
            'global',
            ...(config.vue ? ['deep', 'slotted'] : []),
          ],
        },
      ],

      // ── Apagadas: cosmética que no dice nada de diseño ────────────────────
      // Dejarlas encendidas ahoga los errores de diseño entre avisos de líneas en
      // blanco; el formato es cosa de Prettier.
      'rule-empty-line-before': null,
      'declaration-empty-line-before': null,
      'comment-empty-line-before': null,
      'at-rule-empty-line-before': null,
      'custom-property-empty-line-before': null,
      'scss/double-slash-comment-empty-line-before': null,
      'scss/dollar-variable-empty-line-before': null,
      'color-hex-length': null,
      // Chocan con los nombres de tokens y de la librería de componentes, o con
      // BEM.
      'custom-property-pattern': null,
      'keyframes-name-pattern': null,
      'no-descending-specificity': null,
      'scss/dollar-variable-pattern': null,
      'scss/at-extend-no-missing-placeholder': null,
    },

    overrides: [
      {
        files: config.tokenSheets,
        rules: {
          'color-no-hex': null,
          'color-named': null,
          'declaration-property-value-disallowed-list': null,
          'declaration-property-value-allowed-list': null,
        },
      },
      {
        files: config.typographySheets,
        rules: {
          'property-disallowed-list': null,
          'declaration-property-value-allowed-list': [
            tokenValues,
            allowedMessage,
          ],
        },
      },
      ...(config.bemit
        ? [
            {
              files: config.globalSheets,
              rules: {
                'scss/selector-class-pattern': [
                  PREFIXED,
                  {
                    resolveNestedSelectors: true,
                    message:
                      'En la hoja global, toda clase lleva el prefijo de su capa (o-, l-, c-, u-) o es de estado (is-, has-), en BEM y sin elementos de elementos.',
                  },
                ],
              },
            },
          ]
        : []),
      {
        files: config.utilitySheets,
        rules: { 'declaration-no-important': null },
      },
      ...(config.bemit
        ? [
            {
              files: config.toolsSheets,
              rules: {
                // Con min-/max- y no con rangos (`width <= 600px`), para que
                // mobileFirst pueda distinguir uno de otro.
                'media-feature-range-notation': 'prefix',
                'media-feature-name-disallowed-list': config.mobileFirst
                  ? [
                      ['max-width', 'max-height', 'width', 'height'],
                      {
                        message:
                          'Teléfono primero: los mixins suman desde un ancho con (min-width: …).',
                      },
                    ]
                  : null,
              },
            },
          ]
        : []),
    ],
  };
}
