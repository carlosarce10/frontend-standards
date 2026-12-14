// Los presets de lint contra un proyecto de prueba: lo correcto pasa limpio y
// cada violación cae en la regla que la cubre. Necesita `npm install`.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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
// El mismo preset de Stylelint con CONFIG de un proyecto sin Vue ni tripletes.
let plainConfig;
let plainByFile;

const byFile = (entries) => new Map(entries);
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
  const eslintResults = await eslint.lintFiles(['src']);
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

  let plain = fs.readFileSync(PRESETS['stylelint.config.js'], 'utf8');
  for (const key of ['vue', 'themeTriplets']) {
    const on = `\n  ${key}: true,\n`;
    assert.equal(plain.split(on).length, 2, `CONFIG.${key} no está en true`);
    plain = plain.replace(on, `\n  ${key}: false,\n`);
  }
  const plainFile = path.join(WORK, 'stylelint.plain.config.js');
  fs.writeFileSync(plainFile, plain);
  plainConfig = (await import(plainFile)).default;
  plainByFile = await lintStyles('src/**/*.scss', plainFile);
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

test(
  'Stylelint: lo correcto pasa limpio, y las hojas de tokens y familias admiten literales',
  needsDeps,
  () => {
    for (const rel of [
      'src/modules/orders/pages/OrdersPage.vue',
      'src/assets/styles/components/_c-card.scss',
      'src/assets/styles/settings/_tokens.scss',
      'src/assets/styles/elements/_typography.scss',
      'src/modules/orders/components/LongStyle.vue',
    ]) {
      assert.deepEqual(stylelintByFile.get(rel), [], rel);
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
    'property-disallowed-list',
    'declaration-property-value-allowed-list',
    'declaration-property-value-disallowed-list',
    'selector-class-pattern',
  ]) {
    assert.ok(found.has(rule), `falta ${rule}`);
  }
  const allowed = stylelintByFile
    .get('src/modules/orders/components/BadColor.vue')
    .filter((r) => r === 'declaration-property-value-allowed-list').length;
  assert.equal(allowed, 3, 'font-size, box-shadow y border-radius');
});

test(
  'Stylelint: la notación de color sigue a CONFIG.themeTriplets',
  needsDeps,
  () => {
    const modern = 'src/assets/styles/components/_c-badge.scss';
    const legacy = 'src/assets/styles/components/_c-card.scss';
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
      plainByFile.get('src/assets/styles/elements/_typography.scss'),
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
