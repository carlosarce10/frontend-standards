// Los presets de lint contra un proyecto de prueba: lo correcto pasa limpio y
// cada violación cae en la regla que la cubre. Necesita `npm install`.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PLUGIN = path.join(ROOT, 'plugins', 'frontend-standards');
const PRESETS = {
  'eslint.config.js': path.join(PLUGIN, 'stacks', 'vue', 'eslint.config.js'),
  'stylelint.config.js': path.join(PLUGIN, 'presets', 'stylelint.config.js'),
};
// Dentro del repo, para que los imports del preset encuentren node_modules.
const WORK = path.join(ROOT, 'tests', '.tmp', `presets-${process.pid}`);
const installed = fs.existsSync(path.join(ROOT, 'node_modules', 'eslint'));

let eslintByFile;
let stylelintByFile;
// El mismo preset de Stylelint con el CONFIG de un proyecto sin Vue, sin
// tripletes, sin librería de componentes y con el teléfono primero.
const PLAIN = {
  vue: false,
  themeTriplets: false,
  vendorClasses: [],
  mobileFirst: true,
};
let plainConfig;
let plainByFile;
// Y con el CONFIG por defecto, salvo un proyecto que no adopta `bemit`.
let noBemitByFile;
// La configuración aparte que mide la deuda de bemit, sobre esa misma sin
// bemit (E-31).
let bemitDebtByFile;

const byFile = (entries) => new Map(entries);
const STYLES = 'src/assets/styles';

// Cambia valores de una línea del bloque CONFIG, cada uno una sola vez.
function setConfig(text, values) {
  for (const [key, value] of Object.entries(values)) {
    const line = new RegExp(`\\n  ${key}: [^\\n]*,\\n`, 'g');
    assert.equal(text.match(line)?.length, 1, `CONFIG.${key}`);
    text = text.replace(line, `\n  ${key}: ${JSON.stringify(value)},\n`);
  }
  return text;
}
const rulesOf = (map, rel) => new Set(map.get(rel) ?? []);

before(async () => {
  if (!installed) return;
  fs.rmSync(WORK, { recursive: true, force: true });
  fs.cpSync(path.join(ROOT, 'tests', 'fixtures', 'preset-app'), WORK, {
    recursive: true,
  });
  for (const [file, from] of Object.entries(PRESETS)) {
    fs.copyFileSync(from, path.join(WORK, file));
  }

  const { ESLint } = await import('eslint');
  const eslint = new ESLint({
    cwd: WORK,
    overrideConfigFile: path.join(WORK, 'eslint.config.js'),
  });
  // Los hooks propios del proyecto también: `eslint .` entra en `.claude/`.
  const eslintResults = await eslint.lintFiles([
    'src',
    'tests',
    '.claude/hooks',
  ]);
  eslintByFile = byFile(
    eslintResults.map((r) => [
      path.relative(WORK, r.filePath).split(path.sep).join('/'),
      r.messages.map((m) => m.ruleId ?? `fatal: ${m.message}`),
    ]),
  );

  const stylelint = (await import('stylelint')).default;
  const lintStyles = async (files, configFile) => {
    const { results } = await stylelint.lint({ files, cwd: WORK, configFile });
    return byFile(
      results.map((r) => [
        path.relative(WORK, r.source).split(path.sep).join('/'),
        [
          ...r.warnings.map((w) => w.rule),
          ...r.invalidOptionWarnings.map((w) => `invalid: ${w.text}`),
          ...r.parseErrors.map((e) => `parse: ${e.text}`),
        ],
      ]),
    );
  };
  stylelintByFile = await lintStyles(
    'src/**/*.{scss,vue}',
    path.join(WORK, 'stylelint.config.js'),
  );

  const plainFile = path.join(WORK, 'stylelint.plain.config.js');
  fs.writeFileSync(
    plainFile,
    setConfig(fs.readFileSync(PRESETS['stylelint.config.js'], 'utf8'), PLAIN),
  );
  plainConfig = (await import(plainFile)).default;
  plainByFile = await lintStyles('src/**/*.scss', plainFile);

  const noBemitFile = path.join(WORK, 'stylelint.nobemit.config.js');
  fs.writeFileSync(
    noBemitFile,
    setConfig(fs.readFileSync(PRESETS['stylelint.config.js'], 'utf8'), {
      bemit: false,
    }),
  );
  noBemitByFile = await lintStyles('src/**/*.{scss,vue}', noBemitFile);

  const bemitDebtFile = path.join(WORK, 'stylelint.bemit-debt.config.js');
  const wrapper = fs.readFileSync(
    path.join(PLUGIN, 'presets', 'stylelint.bemit.config.js'),
    'utf8',
  );
  const importLine = "from './stylelint.config.js';";
  assert.equal(wrapper.split(importLine).length, 2, 'importa el preset');
  fs.writeFileSync(
    bemitDebtFile,
    wrapper.replace(importLine, "from './stylelint.nobemit.config.js';"),
  );
  bemitDebtByFile = await lintStyles('src/**/*.{scss,vue}', bemitDebtFile);
});

after(() => fs.rmSync(WORK, { recursive: true, force: true }));

const needsDeps = { skip: !installed && 'sin node_modules: corre npm install' };

test('ESLint: lo correcto pasa sin un solo mensaje', needsDeps, () => {
  for (const rel of [
    'src/modules/orders/pages/OrdersPage.vue',
    'src/modules/orders/services/orders.service.ts',
    'src/plugins/vuetify.ts',
    'src/plugins/http.ts',
    'src/shared/composables/useNotification.ts',
    'src/shared/utils/notify.ts',
    // Un hook propio corre en Node.
    '.claude/hooks/report.mjs',
    // Componentes de mentira dentro de una prueba: varios por archivo y sin
    // valor por defecto en sus props.
    'tests/unit/stubs.spec.ts',
  ]) {
    assert.deepEqual(eslintByFile.get(rel), [], rel);
  }
});

test('ESLint: forma del componente', needsDeps, () => {
  const found = rulesOf(
    eslintByFile,
    'src/modules/orders/components/BadShape.vue',
  );
  for (const rule of [
    'vue/component-api-style',
    'vue/block-lang',
    'vue/custom-event-name-casing',
    'vue/enforce-style-attribute',
  ]) {
    assert.ok(found.has(rule), `falta ${rule}`);
  }
  assert.ok(
    rulesOf(eslintByFile, 'src/modules/orders/components/LongStyle.vue').has(
      'vue/max-lines-per-block',
    ),
  );
});

test(
  'ESLint: color fuera de los tokens, en script y en plantilla',
  needsDeps,
  () => {
    const found = rulesOf(
      eslintByFile,
      'src/modules/orders/components/BadColor.vue',
    );
    for (const rule of [
      'no-restricted-syntax',
      'vue/no-restricted-static-attribute',
      'vue/no-restricted-syntax',
      'vue/no-restricted-class',
    ]) {
      assert.ok(found.has(rule), `falta ${rule}`);
    }
    const hexInScript = eslintByFile
      .get('src/modules/orders/components/BadColor.vue')
      .filter((r) => r === 'no-restricted-syntax').length;
    assert.equal(hexInScript, 3, 'hex, rgb() y Material en el script');
  },
);

test('ESLint: envoltorios y fronteras de módulo', needsDeps, () => {
  const messages = eslintByFile.get(
    'src/modules/orders/components/BadImports.vue',
  );
  assert.equal(
    messages.filter((r) => r === '@typescript-eslint/no-restricted-imports')
      .length,
    2,
    'sweetalert2 y axios',
  );
  assert.equal(
    messages.filter((r) => r === 'no-restricted-imports').length,
    1,
    'sólo billing; auth es plataforma',
  );
});

test('ESLint: TypeScript', needsDeps, () => {
  const found = rulesOf(eslintByFile, 'src/modules/orders/utils/parse.ts');
  assert.ok(found.has('@typescript-eslint/no-explicit-any'));
  assert.ok(found.has('preserve-caught-error'));
});

test('ESLint: imports y limpieza', needsDeps, () => {
  assert.deepEqual(
    eslintByFile.get('src/modules/orders/components/BadRelative.vue'),
    ['frontend-standards/relative-imports'],
    'sólo el relativo que sale del módulo',
  );
  assert.deepEqual(eslintByFile.get('src/modules/orders/utils/barrel.ts'), [
    'no-restricted-syntax',
    'no-restricted-syntax',
  ]);
  assert.deepEqual(eslintByFile.get('src/modules/orders/utils/log.ts'), [
    'no-console',
  ]);
});

test(
  'Stylelint: lo correcto pasa limpio, y las hojas de tokens y familias admiten literales',
  needsDeps,
  () => {
    for (const rel of [
      'src/modules/orders/pages/OrdersPage.vue',
      'src/modules/orders/components/LongStyle.vue',
      `${STYLES}/settings/_tokens.scss`,
      `${STYLES}/settings/_breakpoints.scss`,
      `${STYLES}/tools/_media.scss`,
      `${STYLES}/elements/_typography.scss`,
      `${STYLES}/objects/_layout.scss`,
      `${STYLES}/components/_card.scss`,
      `${STYLES}/components/_vendor.scss`,
      `${STYLES}/utilities/_visibility.scss`,
      // calc() y clamp() que parten de un token, y el anillo con inset.
      `${STYLES}/components/_derived.scss`,
    ]) {
      assert.deepEqual(stylelintByFile.get(rel), [], rel);
    }
  },
);

// Las líneas en blanco son cosa de Prettier: una regla que las pide o las
// prohíbe choca con una hoja que Prettier da por buena.
test(
  'Stylelint: ninguna regla de líneas en blanco que Prettier no resuelva',
  needsDeps,
  async () => {
    const stylelint = (await import('stylelint')).default;
    for (const rel of [
      `${STYLES}/components/_card.scss`,
      'src/modules/orders/pages/OrdersPage.vue',
    ]) {
      const { rules } = await stylelint.resolveConfig(path.join(WORK, rel), {
        cwd: WORK,
        configFile: path.join(WORK, 'stylelint.config.js'),
      });
      const on = Object.entries(rules)
        .filter(([rule]) => rule.endsWith('-empty-line-before'))
        .filter(([, value]) => value !== null && value?.[0] !== null)
        .map(([rule]) => rule);
      // Prettier escribe `} @else {` en una línea: ésta no llega a saltar.
      assert.deepEqual(on, ['scss/at-else-empty-line-before'], rel);
    }
  },
);

test(
  'Stylelint: un calc() sin token y una sombra que no es anillo siguen fuera',
  needsDeps,
  () => {
    assert.deepEqual(
      stylelintByFile.get(`${STYLES}/components/_bad-derived.scss`),
      [
        'declaration-property-value-allowed-list',
        'declaration-property-value-allowed-list',
      ],
    );
  },
);

test(
  'Stylelint: con bemit apagado, su deuda se mide con la configuración aparte',
  needsDeps,
  () => {
    for (const rel of [
      `${STYLES}/components/_bad-names.scss`,
      'src/modules/orders/components/BadLayout.vue',
    ]) {
      assert.deepEqual(
        bemitDebtByFile.get(rel),
        stylelintByFile.get(rel),
        `${rel}: lo mismo que con CONFIG.bemit encendido`,
      );
      assert.notDeepEqual(bemitDebtByFile.get(rel), noBemitByFile.get(rel));
    }
  },
);

test('Stylelint: color, tipografía, sombra, radio y BEM', needsDeps, () => {
  const found = rulesOf(
    stylelintByFile,
    'src/modules/orders/components/BadColor.vue',
  );
  for (const rule of [
    'color-no-hex',
    'color-named',
    'declaration-property-value-allowed-list',
    'declaration-property-value-disallowed-list',
    'scss/selector-class-pattern',
  ]) {
    assert.ok(found.has(rule), `falta ${rule}`);
  }
  const allowed = stylelintByFile
    .get('src/modules/orders/components/BadColor.vue')
    .filter((r) => r === 'declaration-property-value-allowed-list').length;
  assert.equal(
    allowed,
    4,
    'font-size, font-family, box-shadow y border-radius',
  );
});

test(
  'Stylelint: un componente toma su familia por su token; el atajo font, sólo en la hoja de tipografía (E-45)',
  needsDeps,
  () => {
    assert.deepEqual(
      stylelintByFile.get(`${STYLES}/components/_bad-family.scss`).sort(),
      [
        'declaration-property-value-allowed-list',
        'declaration-property-value-allowed-list',
        'property-disallowed-list',
      ],
    );
  },
);

test('Stylelint: el token de una familia no es uno de tamaño (E-45)', async () => {
  const { CONFIG, stylelintConfig } = await import(
    pathToFileURL(PRESETS['stylelint.config.js']).href
  );
  const family = (config) =>
    stylelintConfig(config).rules['declaration-property-value-allowed-list'][0][
      'font-family'
    ];
  const [porDefecto] = family(CONFIG);
  assert.ok(porDefecto.test('var(--font-display)'));
  assert.ok(!porDefecto.test('var(--font-size-xl)'));
  assert.ok(!porDefecto.test('var(--font-display, serif)'));
  // Con otro prefijo de tamaño, cualquier --font-<rol> es una familia.
  const [otro] = family({ ...CONFIG, fontSize: '--text-' });
  assert.ok(otro.test('var(--font-size)'));
});

test(
  'Stylelint: la notación de color sigue a CONFIG.themeTriplets',
  needsDeps,
  () => {
    const modern = `${STYLES}/components/_badge.scss`;
    const legacy = `${STYLES}/components/_card.scss`;
    assert.ok(
      rulesOf(stylelintByFile, modern).has('alpha-value-notation'),
      'con tripletes, el alfa en porcentaje no vale',
    );
    assert.deepEqual(plainByFile.get(modern), [], 'sin tripletes, sí');
    assert.ok(
      rulesOf(plainByFile, legacy).has('color-function-alias-notation'),
      'sin tripletes, rgba() no vale',
    );
    assert.deepEqual(
      plainByFile.get(`${STYLES}/elements/_typography.scss`),
      [],
    );
  },
);

test('Stylelint: sin CONFIG.vue no pide nada de Vue', needsDeps, () => {
  assert.ok(
    !plainConfig.extends.some((c) => c.includes('vue')),
    `extiende ${plainConfig.extends}`,
  );
  const ignored =
    plainConfig.rules['selector-pseudo-class-no-unknown'][1]
      .ignorePseudoClasses;
  assert.deepEqual(ignored, ['global']);
});

test('Stylelint: la hoja global pide el prefijo de su capa', needsDeps, () => {
  const messages = stylelintByFile.get(`${STYLES}/components/_bad-names.scss`);
  assert.equal(
    messages.filter((r) => r === 'scss/selector-class-pattern').length,
    3,
    'sin prefijo, un elemento con elementos y lo mismo anidado',
  );
  for (const rule of [
    'selector-max-id',
    'declaration-no-important',
    'media-feature-name-disallowed-list',
  ]) {
    assert.ok(messages.includes(rule), `falta ${rule}`);
  }
});

test(
  'Stylelint: sin CONFIG.bemit, ni prefijos de capa ni anchos en mixins; BEM, #id y !important siguen',
  needsDeps,
  () => {
    const names = noBemitByFile.get(`${STYLES}/components/_bad-names.scss`);
    assert.equal(
      names.filter((r) => r === 'scss/selector-class-pattern').length,
      2,
      'el elemento con elementos, suelto y anidado; .card sin prefijo vale',
    );
    assert.ok(names.includes('selector-max-id'));
    assert.ok(names.includes('declaration-no-important'));
    for (const rel of [
      `${STYLES}/components/_bad-names.scss`,
      'src/modules/orders/components/BadLayout.vue',
    ]) {
      assert.ok(
        !rulesOf(noBemitByFile, rel).has('media-feature-name-disallowed-list'),
        `${rel}: sin mixins, un ancho en el @media vale`,
      );
    }
    assert.deepEqual(
      noBemitByFile.get(`${STYLES}/tools/_bad-media.scss`),
      [],
      'sin tools/, la notación del rango no cuenta',
    );
  },
);

test(
  'Stylelint: en un componente, BEM sin prefijo, pero sin !important ni anchos',
  needsDeps,
  () => {
    const found = rulesOf(
      stylelintByFile,
      'src/modules/orders/components/BadLayout.vue',
    );
    assert.ok(
      !found.has('scss/selector-class-pattern'),
      'el bloque sin prefijo vale',
    );
    assert.ok(found.has('declaration-no-important'));
    assert.ok(found.has('media-feature-name-disallowed-list'));
  },
);

test(
  'Stylelint: los mixins de tools escriben min-/max-, y mobileFirst sólo min-',
  needsDeps,
  () => {
    assert.deepEqual(
      stylelintByFile.get(`${STYLES}/tools/_bad-media.scss`),
      ['media-feature-range-notation'],
      'un rango no vale',
    );
    assert.deepEqual(
      plainByFile.get(`${STYLES}/tools/_media.scss`),
      ['media-feature-name-disallowed-list'],
      'con mobileFirst, until (max-width) no vale',
    );
    assert.ok(
      rulesOf(plainByFile, `${STYLES}/tools/_bad-media.scss`).has(
        'media-feature-name-disallowed-list',
      ),
      'con mobileFirst, el rango (width <= …) tampoco',
    );
  },
);

test(
  'Stylelint: las clases de la librería, sólo con CONFIG.vendorClasses',
  needsDeps,
  () => {
    assert.deepEqual(plainByFile.get(`${STYLES}/components/_vendor.scss`), [
      'scss/selector-class-pattern',
    ]);
  },
);

test(
  'Stylelint: en un componente, el anidado también se revisa',
  needsDeps,
  () => {
    assert.deepEqual(
      stylelintByFile.get('src/modules/orders/components/BadNested.vue'),
      ['scss/selector-class-pattern'],
    );
  },
);

test(
  'Stylelint: una excepción lleva motivo y sólo si hace falta',
  needsDeps,
  () => {
    assert.deepEqual(
      stylelintByFile.get(`${STYLES}/components/_disable.scss`).sort(),
      ['--report-descriptionless-disables', '--report-needless-disables'],
    );
  },
);

// Las líneas desde el primer import hasta el último.
function importBlock(text) {
  const lines = text.split('\n');
  const isImport = (line) => line.startsWith('import ');
  return lines
    .slice(lines.findIndex(isImport), lines.findLastIndex(isImport) + 1)
    .join('\n');
}

test(
  'Prettier: paquetes, después @/ y después relativos',
  needsDeps,
  async () => {
    const prettier = await import('prettier');
    const preset = (
      await import(
        pathToFileURL(path.join(PLUGIN, 'presets', 'prettier.imports.js'))
      )
    ).default;
    const format = (rel) => {
      const filepath = path.join(ROOT, 'tests', 'fixtures', 'preset-app', rel);
      return prettier.format(fs.readFileSync(filepath, 'utf8'), {
        ...preset,
        singleQuote: true,
        filepath,
      });
    };

    assert.equal(
      importBlock(await format('format/unsorted.ts')),
      [
        "import { readFile } from 'node:fs/promises';",
        "import { useQuery } from '@tanstack/vue-query';",
        "import { formatMoney } from '@/shared/money';",
        "import type { Order } from '../types';",
        "import { parseOrder } from './parse';",
      ].join('\n'),
    );
    assert.equal(
      importBlock(await format('format/Unsorted.vue')),
      [
        "import { computed } from 'vue';",
        "import { formatMoney } from '@/shared/money';",
        "import OrderCard from './OrderCard.vue';",
      ].join('\n'),
    );
  },
);
