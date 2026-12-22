// eslint-coverage.mjs (E-41): con el ESLint y el eslint-plugin-oxlint del
// repo, separa las reglas que enciende un ESLint en las que cubre la
// configuración de oxlint, las que tienen par en oxlint y las que no.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  coverage,
  CoverageError,
} from '../plugins/frontend-standards/skills/adopt/eslint-coverage.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(
  ROOT,
  'plugins',
  'frontend-standards',
  'skills',
  'adopt',
  'eslint-coverage.mjs',
);
const WORK = path.join(ROOT, 'tests', '.tmp', `coverage-${process.pid}`);
const installed = fs.existsSync(
  path.join(ROOT, 'node_modules', 'eslint-plugin-oxlint'),
);
const needsDeps = { skip: !installed && 'sin node_modules: corre npm install' };

const write = (rel, text) => {
  fs.mkdirSync(path.dirname(path.join(WORK, rel)), { recursive: true });
  fs.writeFileSync(path.join(WORK, rel), text);
};

before(() => {
  fs.rmSync(WORK, { recursive: true, force: true });
  write('package.json', '{ "type": "module", "private": true }\n');
  // Dos reglas que oxlint cubre (una pide tipos), una con par que esta
  // configuración no enciende y una sin par en oxlint.
  write(
    'eslint.config.js',
    `import ts from '@typescript-eslint/eslint-plugin';

export default [
  {
    files: ['**/*.js'],
    plugins: { '@typescript-eslint': ts },
    rules: {
      'no-debugger': 'error',
      '@typescript-eslint/no-floating-promises': 'error',
      'prefer-const': ['error', { destructuring: 'all' }],
      'no-octal': 'warn',
    },
  },
];
`,
  );
  // Con comentarios, como el preset del stack.
  write(
    '.oxlintrc.json',
    `// Sin categorías: sólo estas dos.
{
  "categories": { "correctness": "off" },
  "rules": {
    "no-debugger": "error",
    "typescript/no-floating-promises": "error"
  }
}
`,
  );
  write(
    'con-prefer-const.json',
    '{ "categories": { "correctness": "off" }, "rules": { "no-debugger": "error", "typescript/no-floating-promises": "error", "prefer-const": "error" } }\n',
  );
  write('src/a.js', 'export const a = 1;\n');
  write('src/b.ts', 'export const b = 1;\n');
});

after(() => fs.rmSync(WORK, { recursive: true, force: true }));

test(
  'separa lo cubierto, lo que tiene par y lo que no',
  needsDeps,
  async () => {
    const r = await coverage({ proyecto: WORK, archivos: ['src/a.js'] });
    assert.deepEqual(r.archivos, ['src/a.js']);
    // La que pide tipos cuenta como cubierta: el stack corre --type-aware.
    assert.equal(r.cubiertas, 2);
    assert.deepEqual(Object.keys(r.conPar), ['prefer-const']);
    // Con sus opciones de ESLint (y los valores por defecto que ESLint añade),
    // para llevarlas a oxlint.
    const [severity, options] = r.conPar['prefer-const'];
    assert.equal(severity, 'error');
    assert.equal(options.destructuring, 'all');
    assert.deepEqual(r.sinPar, { 'no-octal': ['warn'] });
  },
);

test('lo que se enciende en oxlint pasa a cubierto', needsDeps, async () => {
  const r = await coverage({
    proyecto: WORK,
    oxlint: 'con-prefer-const.json',
    archivos: ['src/a.js'],
  });
  assert.equal(r.cubiertas, 3);
  assert.deepEqual(r.conPar, {});
  assert.deepEqual(r.sinPar, { 'no-octal': ['warn'] });
});

test(
  'falla con un archivo que ESLint no revisa o sin archivos',
  needsDeps,
  async () => {
    await assert.rejects(
      coverage({ proyecto: WORK, archivos: ['src/b.ts'] }),
      CoverageError,
    );
    await assert.rejects(coverage({ proyecto: WORK }), CoverageError);
    await assert.rejects(
      coverage({
        proyecto: WORK,
        oxlint: 'no-existe.json',
        archivos: ['src/a.js'],
      }),
      CoverageError,
    );
  },
);

// Sin la pila de ESLint: un `.eslintrc` (ESLint 8) o una configuración que no
// carga salen como CoverageError, y la CLI, con 2.
test(
  'falla con un .eslintrc o con una configuración que no carga',
  needsDeps,
  async () => {
    write('legacy/package.json', '{ "private": true }\n');
    write('legacy/.eslintrc.json', '{ "rules": { "no-debugger": "error" } }\n');
    write('legacy/.oxlintrc.json', '{}\n');
    write('legacy/src/a.js', 'export const a = 1;\n');
    await assert.rejects(
      coverage({ proyecto: path.join(WORK, 'legacy'), archivos: ['src/a.js'] }),
      (error) =>
        error instanceof CoverageError &&
        /\.eslintrc\.json.*ESLint 8/.test(error.message),
    );
    write('roto/package.json', '{ "type": "module", "private": true }\n');
    write(
      'roto/eslint.config.js',
      "import 'paquete-que-no-existe';\nexport default [];\n",
    );
    write('roto/.oxlintrc.json', '{}\n');
    write('roto/src/a.js', 'export const a = 1;\n');
    await assert.rejects(
      coverage({ proyecto: path.join(WORK, 'roto'), archivos: ['src/a.js'] }),
      (error) =>
        error instanceof CoverageError &&
        /no pudo resolver la configuración de src\/a\.js/.test(error.message),
    );
    const cli = spawnSync(
      process.execPath,
      [SCRIPT, '--proyecto', path.join(WORK, 'roto'), 'src/a.js'],
      { encoding: 'utf8' },
    );
    assert.equal(cli.status, 2);
    assert.doesNotMatch(cli.stderr, /\n\s+at /);
  },
);

// El puente sigue a oxlint (su peer es ~ la versión de oxlint): el del repo,
// con el que se prueba este script, va en la versión del stack.
test('el eslint-plugin-oxlint del repo va en la versión de oxlint del stack', () => {
  const stack = JSON.parse(
    fs.readFileSync(
      path.join(
        ROOT,
        'plugins',
        'frontend-standards',
        'stacks',
        'react',
        'package-scripts.json',
      ),
      'utf8',
    ),
  );
  const oxlint = stack.devDependencies.find((d) => d.startsWith('oxlint@'));
  const repo = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'),
  );
  assert.equal(
    `oxlint@${repo.devDependencies['eslint-plugin-oxlint']}`,
    oxlint,
  );
});

test('la CLI imprime JSON y sale con 1, 0 o 2', needsDeps, () => {
  const run = (...args) =>
    spawnSync(process.execPath, [SCRIPT, '--proyecto', WORK, ...args], {
      encoding: 'utf8',
    });
  const left = run('src/a.js');
  assert.equal(left.status, 1, left.stderr);
  assert.equal(JSON.parse(left.stdout).cubiertas, 2);
  // Sin `no-octal`, no queda nada fuera.
  write(
    'eslint.config.js',
    "export default [{ files: ['**/*.js'], rules: { 'no-debugger': 'error' } }];\n",
  );
  assert.equal(run('src/a.js').status, 0);
  assert.equal(run().status, 2);
});
