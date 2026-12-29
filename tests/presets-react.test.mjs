// El preset de oxlint de React contra su proyecto de prueba: lo correcto pasa
// limpio y cada violación cae en la regla que la cubre. Necesita `npm install`.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FIXTURE = path.join(ROOT, 'tests', 'fixtures', 'preset-react-app');
const PRESET = path.join(
  ROOT,
  'plugins',
  'frontend-standards',
  'stacks',
  'react',
  'oxlintrc.json',
);
const OXLINT = path.join(ROOT, 'node_modules', '.bin', 'oxlint');
const installed = fs.existsSync(OXLINT);
const needsDeps = { skip: !installed && 'sin node_modules: corre npm install' };

// Fuera del repo: oxlint respeta el .gitignore, que ignora tests/.tmp.
let work;
let result;
let byFile;

// Un hook propio del proyecto: `npm run lint`, sin rutas, también lo revisa.
const HOOK = '.claude/hooks/report.mjs';

const codesOf = (rel) => byFile.get(rel) ?? [];
const has = (rel, codes) => {
  const found = new Set(codesOf(rel));
  for (const code of codes) assert.ok(found.has(code), `${rel}: falta ${code}`);
};

before(() => {
  if (!installed) return;
  work = fs.mkdtempSync(path.join(os.tmpdir(), 'preset-react-'));
  fs.cpSync(FIXTURE, work, { recursive: true });
  fs.copyFileSync(PRESET, path.join(work, '.oxlintrc.json'));
  fs.symlinkSync(
    path.join(ROOT, 'node_modules'),
    path.join(work, 'node_modules'),
    'dir',
  );
  const run = spawnSync(
    OXLINT,
    ['--type-aware', '-f', 'json', 'src', 'vite.config.ts', HOOK],
    { cwd: work, encoding: 'utf8' },
  );
  result = JSON.parse(run.stdout);
  byFile = new Map();
  for (const { filename, code } of result.diagnostics) {
    byFile.set(filename, [...(byFile.get(filename) ?? []), code]);
  }
});

after(() => {
  if (!work) return;
  // Primero el enlace, para no tocar nunca el node_modules del repo.
  fs.unlinkSync(path.join(work, 'node_modules'));
  fs.rmSync(work, { recursive: true, force: true });
});

test('oxlint: revisa todo el proyecto de prueba', needsDeps, () => {
  const files = fs.readdirSync(path.join(FIXTURE, 'src'), { recursive: true });
  const count = files.filter((f) => /\.tsx?$/.test(f)).length + 2;
  assert.equal(result.number_of_files, count, 'src, vite.config.ts y el hook');
});

test('oxlint: lo correcto pasa sin un solo mensaje', needsDeps, () => {
  for (const rel of [
    'vite.config.ts',
    'src/ui/Button.tsx',
    'src/ui/Dialog.tsx',
    'src/ui/Spinner.tsx',
    'src/ui/useOutsideClick.ts',
    'src/app/main.tsx',
    'src/api/orders.ts',
    // De `api` y de `lib` sí importa.
    'src/api/customers.ts',
    'src/lib/status.ts',
    'src/features/orders/ordersQuery.ts',
    'src/features/orders/OrdersPage.tsx',
    'src/features/orders/OrdersPage.test.tsx',
    // Un re-export con nombre: oxlint no lo ve, lo dice code.md.
    'src/features/orders/reexport.ts',
    // Un hook propio escribe en la consola.
    HOOK,
  ]) {
    assert.deepEqual(codesOf(rel), [], rel);
  }
});

test('oxlint: componentes', needsDeps, () => {
  has('src/features/orders/BadComponent.tsx', [
    'eslint(no-restricted-imports)',
    'eslint(no-console)',
    'react(purity)',
    'react(static-components)',
    'react(no-unstable-nested-components)',
    'react(no-danger)',
    'react(forbid-dom-props)',
    'react(no-array-index-key)',
    'jsx-a11y(alt-text)',
  ]);
});

test('oxlint: hooks y efectos', needsDeps, () => {
  has('src/features/orders/BadHooks.tsx', [
    'react-hooks(rules-of-hooks)',
    'react-hooks(exhaustive-deps)',
    'react(set-state-in-effect)',
    'react(no-deriving-state-in-effects)',
  ]);
});

test('oxlint: pruebas y promesas', needsDeps, () => {
  has('src/features/orders/BadTests.test.tsx', ['vitest(no-focused-tests)']);
  has('src/lib/BadPromises.ts', ['promise(no-new-statics)']);
});

test(
  'oxlint: imports, barriles, ciclos y export por defecto',
  needsDeps,
  () => {
    assert.deepEqual(codesOf('src/features/orders/BadImports.ts').sort(), [
      'eslint(no-restricted-imports)',
      'eslint(no-restricted-imports)',
      'import(no-relative-parent-imports)',
    ]);
    assert.deepEqual(codesOf('src/features/orders/barrel.ts'), [
      'oxc(no-barrel-file)',
    ]);
    assert.deepEqual(codesOf('src/features/orders/legacy.ts'), [
      'import(no-default-export)',
    ]);
    assert.deepEqual(codesOf('src/lib/cycleA.ts'), ['import(no-cycle)']);
    assert.deepEqual(codesOf('src/features/orders/sideEffect.ts'), [
      'import(no-unassigned-import)',
    ]);
    assert.deepEqual(codesOf('src/features/orders/BadExports.tsx'), [
      'react(only-export-components)',
    ]);
  },
);

test(
  'oxlint: cada carpeta limita sus imports y mantiene las restricciones comunes',
  needsDeps,
  () => {
    assert.deepEqual(codesOf('src/ui/BadUi.tsx'), [
      'eslint(no-restricted-imports)',
      'eslint(no-restricted-imports)',
    ]);
    assert.deepEqual(codesOf('src/lib/BadLib.ts'), [
      'eslint(no-restricted-imports)',
    ]);
    // `lib` no usa React, ni con un import que en otra carpeta vale (E-46).
    assert.deepEqual(codesOf('src/lib/BadReact.ts'), [
      'eslint(no-restricted-imports)',
    ]);
    assert.deepEqual(codesOf('src/api/BadApi.ts'), [
      'eslint(no-restricted-imports)',
    ]);
    // `api` tampoco importa una funcionalidad, se llame como se llame (E-46).
    assert.deepEqual(codesOf('src/api/BadFeature.ts'), [
      'eslint(no-restricted-imports)',
    ]);
  },
);

// Un override reemplaza las opciones de no-restricted-imports: si olvida una
// ruta común, esa carpeta la deja pasar sin que lo vea ningún caso del fixture.
test('el preset: cada override de no-restricted-imports repite las rutas comunes', () => {
  const preset = JSON.parse(
    fs
      .readFileSync(PRESET, 'utf8')
      .split('\n')
      .filter((line) => !/^\s*\/\//.test(line))
      .join('\n'),
  );
  const common = preset.rules['no-restricted-imports'][1].paths;
  const overrides = preset.overrides.filter(
    (o) => o.rules['no-restricted-imports'],
  );
  assert.ok(overrides.length > 0, 'ningún override limita imports');
  for (const { files, rules } of overrides) {
    const { paths: own = [], patterns = [] } =
      rules['no-restricted-imports'][1];
    // Un patrón que veta el paquete entero cubre sus restricciones (`lib`).
    const vetoed = (name) =>
      patterns.some((p) => p.regex && new RegExp(p.regex).test(name));
    // La carpeta de UI es la única que importa React Aria.
    const expected = files.includes('src/ui/**')
      ? common.filter((p) => p.name !== 'react-aria-components')
      : common;
    for (const p of expected) {
      assert.ok(
        vetoed(p.name) || own.some((o) => isDeepStrictEqual(o, p)),
        `${files.join(', ')}: falta ${p.name}`,
      );
    }
  }
});

// E-42: lo que recomiendan @eslint/js, typescript-eslint y react-hooks fuera
// de `correctness`. Sin ellas, un proyecto que pasa de ESLint (E-41) afloja.
test('oxlint: las recomendadas fuera de correctness', needsDeps, () => {
  has('src/lib/BadRecommended.ts', [
    'eslint(no-array-constructor)',
    'eslint(no-case-declarations)',
    'eslint(no-empty)',
    'eslint(no-fallthrough)',
    'eslint(no-prototype-builtins)',
    'eslint(no-regex-spaces)',
    'eslint(no-var)',
    'eslint(prefer-const)',
    'eslint(prefer-rest-params)',
    'eslint(prefer-spread)',
    'typescript(ban-ts-comment)',
    'typescript(no-empty-object-type)',
    'typescript(no-namespace)',
    'typescript(no-require-imports)',
    'typescript(no-unsafe-function-type)',
  ]);
  has('src/features/orders/BadCompiler.tsx', ['react(unsupported-syntax)']);
});

test('oxlint: reglas con tipos', needsDeps, () => {
  has('src/lib/BadTypes.ts', [
    'typescript(no-explicit-any)',
    'typescript(switch-exhaustiveness-check)',
    'typescript(no-misused-promises)',
    'eslint(preserve-caught-error)',
  ]);
});
