// frontend-standards · preset de ESLint para Vue 3 + Vuetify 3 + TypeScript.
//
// /frontend-standards:adopt lo copia a la raíz del proyecto, y desde ahí es del proyecto:
// ajusta CONFIG a sus rutas y añade sus excepciones con nombre y motivo.
// Toda regla es `error` y el CI corre con --max-warnings=0: una regla nueva
// entra como error o no entra.
//
// Dependencias: eslint @eslint/js eslint-plugin-vue @vue/eslint-config-typescript
// @vue/eslint-config-prettier typescript globals

import js from '@eslint/js';
import pluginVue from 'eslint-plugin-vue';
import {
  defineConfigWithVueTs,
  vueTsConfigs,
} from '@vue/eslint-config-typescript';
import skipFormatting from '@vue/eslint-config-prettier/skip-formatting';
import globals from 'globals';
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const CONFIG = {
  // Una carpeta por módulo. Un módulo no importa de otro.
  modules: 'src/modules',
  // Módulos de plataforma que cualquiera puede importar (sesión, acceso).
  sharedModules: ['auth'],
  // Los únicos archivos donde se escribe un color: el tema y los tokens.
  tokenFiles: ['src/plugins/vuetify.ts', 'src/core/design/**'],
  // Paquetes que sólo se usan a través de su envoltorio. Los tipos sí se
  // pueden importar en cualquier sitio.
  wrapped: [
    {
      name: 'sweetalert2',
      via: ['src/shared/composables/useNotification.ts'],
      message:
        'Usa useNotification(): un solo punto para avisos y confirmaciones.',
    },
    {
      name: 'axios',
      via: ['src/plugins/http.ts'],
      message: 'Usa el cliente HTTP del proyecto, desde un servicio.',
    },
  ],
  // Tokens de tema que la piel no tiene. Con un solo acento: ['secondary'].
  forbiddenThemeColors: [],
  // Si la piel no usa sombras: false, y se prohíben `elevation` y
  // `variant="elevated"`.
  allowElevation: true,
};

// ── Valores que se repiten ────────────────────────────────────────────────

// 3, 4, 6 u 8 dígitos, anclado para no cazar un id ni un fragmento de hash.
const HEX = String.raw`#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})`;

// Paleta Material de Vuetify: colores fijos que no siguen al tema.
const MATERIAL = String.raw`(?:deep-purple|light-blue|light-green|deep-orange|blue-grey|red|pink|purple|indigo|blue|cyan|teal|green|lime|yellow|amber|orange|brown|grey|black|white)(?:-(?:lighten|darken|accent)-[0-9])?`;
const NOT_THEME = [MATERIAL, ...CONFIG.forbiddenThemeColors].join('|');
const MSG_THEME =
  'Color fuera del tema: usa un token (primary, error, success…) o nada para el neutro. Ver .claude/rules/color.md.';

const noThemeLiteral = {
  selector: `Literal[value=/^(?:${NOT_THEME})$/]`,
  message: MSG_THEME,
};
const noColorLiterals = [
  {
    selector: `Literal[value=/^${HEX}$/]`,
    message: 'Hex fuera de los tokens: usa un token del tema.',
  },
  {
    selector: `TemplateElement[value.raw=/${HEX}/]`,
    message: 'Hex dentro de un template literal: usa un token del tema.',
  },
  {
    selector: String.raw`Literal[value=/rgba?\(\s*\d/]`,
    message: 'Un rgb() con números es tan fijo como un hex: usa un token.',
  },
  noThemeLiteral,
];

// Sin barriles: nadie re-exporta, se importa del archivo que define.
const noReexports = [
  'ExportAllDeclaration',
  'ExportNamedDeclaration[source]',
].map((selector) => ({
  selector,
  message:
    'Sin barriles: importa del archivo que define, no lo re-exportes. Ver .claude/rules/code.md.',
}));

// ── Fronteras ─────────────────────────────────────────────────────────────

const wrappedPaths = CONFIG.wrapped.map(({ name, message }) => ({
  name,
  message,
  allowTypeImports: true,
}));

// Relativa a este archivo, no al directorio desde el que se corre ESLint.
const modulesDir = fileURLToPath(
  new URL(`./${CONFIG.modules}`, import.meta.url),
);
const modules = existsSync(modulesDir)
  ? readdirSync(modulesDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
  : [];

// Un import relativo no sale de su módulo: se resuelve contra el archivo, así
// que `../` dentro del módulo vale y `../../otro-modulo` no.
const relativeImports = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      escapes:
        'Este import relativo sale del módulo «{{module}}»: lo de fuera va con `@/`.',
    },
  },
  create(context) {
    const rel = path.relative(modulesDir, context.filename);
    if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) return {};
    const module = rel.split(path.sep)[0];
    const root = path.join(modulesDir, module);
    const check = (node) => {
      const source = node.source?.value;
      if (typeof source !== 'string' || !source.startsWith('.')) return;
      const target = path.resolve(path.dirname(context.filename), source);
      if (target !== root && !target.startsWith(root + path.sep)) {
        context.report({
          node: node.source,
          messageId: 'escapes',
          data: { module },
        });
      }
    };
    return {
      ImportDeclaration: check,
      ImportExpression: check,
      ExportNamedDeclaration: check,
      ExportAllDeclaration: check,
    };
  },
};

// Una regla por módulo, leída de la carpeta: un módulo nuevo queda cubierto
// sin tocar este archivo. Ve los imports con el alias `@/`; los relativos los
// cubre relativeImports.
const moduleBoundaries = modules
  .filter((m) => !CONFIG.sharedModules.includes(m))
  .map((m) => ({
    name: `frontend-standards/frontera-${m}`,
    files: [`${CONFIG.modules}/${m}/**/*.{ts,vue}`],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '@/modules/*',
                `!@/modules/${m}`,
                `!@/modules/${m}/**`,
                ...CONFIG.sharedModules.flatMap((s) => [
                  `!@/modules/${s}`,
                  `!@/modules/${s}/**`,
                ]),
              ],
              message:
                'Un módulo no importa de otro: lo que usan dos sube a la capa compartida.',
            },
          ],
        },
      ],
    },
  }));

export default defineConfigWithVueTs(
  {
    name: 'frontend-standards/ignorados',
    ignores: [
      'dist/**',
      'dist-*/**',
      'coverage/**',
      'playwright-report/**',
      'test-results/**',
      'public/**',
    ],
  },

  js.configs.recommended,
  pluginVue.configs['flat/recommended'],
  vueTsConfigs.recommended,

  {
    name: 'frontend-standards/entorno',
    languageOptions: { globals: { ...globals.browser } },
  },
  {
    name: 'frontend-standards/node',
    files: [
      '*.config.{js,ts,mjs}',
      'scripts/**',
      'tests/e2e/**',
      '.claude/hooks/**',
    ],
    languageOptions: { globals: { ...globals.node } },
  },
  {
    // Un componente de mentira sólo existe para montar al que se prueba: van
    // varios por archivo y sus props no necesitan valor por defecto.
    name: 'frontend-standards/pruebas',
    files: ['**/*.{spec,test}.{ts,js}', 'tests/**'],
    rules: {
      'vue/one-component-per-file': 'off',
      'vue/require-default-prop': 'off',
    },
  },

  {
    name: 'frontend-standards/componentes',
    rules: {
      'vue/component-api-style': ['error', ['script-setup']],
      'vue/block-lang': ['error', { script: { lang: 'ts' } }],
      'vue/define-props-declaration': ['error', 'type-based'],
      'vue/define-emits-declaration': ['error', 'type-based'],
      'vue/custom-event-name-casing': ['error', 'camelCase'],
      'vue/enforce-style-attribute': ['error', { allow: ['scoped'] }],
      'vue/max-lines-per-block': ['error', { style: 80 }],
      // `#item.nombre` es como Vuetify nombra las celdas de v-data-table.
      'vue/valid-v-slot': ['error', { allowModifiers: true }],
      'vue/no-v-html': 'error',
    },
  },

  {
    name: 'frontend-standards/codigo',
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      // `_` marca un argumento que existe por la firma y no se usa.
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      // Relanzar sin `{ cause }` pierde la traza original.
      'preserve-caught-error': ['error', { requireCatchParameter: true }],
    },
  },

  {
    name: 'frontend-standards/imports-y-consola',
    files: ['src/**/*.{ts,vue}'],
    ignores: ['**/*.{spec,test}.ts'],
    plugins: {
      'frontend-standards': { rules: { 'relative-imports': relativeImports } },
    },
    rules: {
      'frontend-standards/relative-imports': 'error',
      'no-console': 'error',
    },
  },

  {
    name: 'frontend-standards/color-en-plantillas',
    files: ['**/*.vue'],
    rules: {
      'vue/no-restricted-static-attribute': [
        'error',
        {
          key: '/^(?:.*-)?color$/',
          value: `/^(?:${HEX}|${NOT_THEME}|default)$/`,
          message: MSG_THEME,
        },
        ...(CONFIG.allowElevation
          ? []
          : [
              {
                key: 'variant',
                value: 'elevated',
                message: 'Esta piel no usa sombra: variant="flat".',
              },
              {
                key: 'elevation',
                value: '/^(?!0$)/',
                message: 'Esta piel no usa sombra: la profundidad es tonal.',
              },
            ]),
      ],
      'vue/no-restricted-class': [
        'error',
        `/^(?:text|bg|border)-(?:${NOT_THEME})$/`,
      ],
      'vue/no-restricted-syntax': ['error', ...noColorLiterals],
    },
  },

  {
    // Una sola entrada de no-restricted-syntax: otra la reemplazaría.
    name: 'frontend-standards/color-y-barriles',
    files: ['**/*.{ts,vue}'],
    ignores: [...CONFIG.tokenFiles, 'tests/**', '**/*.{spec,test}.ts'],
    rules: {
      'no-restricted-syntax': ['error', ...noColorLiterals, ...noReexports],
    },
  },

  {
    name: 'frontend-standards/envoltorios',
    files: ['src/**/*.{ts,vue}'],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        { paths: wrappedPaths },
      ],
    },
  },
  ...CONFIG.wrapped.map(({ name, via }) => ({
    name: `frontend-standards/envoltorio-${name}`,
    files: via,
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        { paths: wrappedPaths.filter((p) => p.name !== name) },
      ],
    },
  })),

  ...moduleBoundaries,

  skipFormatting,
);
