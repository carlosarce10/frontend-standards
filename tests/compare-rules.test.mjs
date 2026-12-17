// El comparador de reglas de `adopt` (E-30): con la salida de `--print-config`
// de antes y de después de unir un preset, dice qué regla se apaga, cuál baja
// a aviso y cuál cambia de opciones.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { compare } from '../plugins/frontend-standards/skills/adopt/compare-rules.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(
  ROOT,
  'plugins',
  'frontend-standards',
  'skills',
  'adopt',
  'compare-rules.mjs',
);
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'frontend-standards-cmp-'));
after(() => fs.rmSync(TMP, { recursive: true, force: true }));

const summary = (list) => list.map(({ regla, cambio }) => `${cambio} ${regla}`);

test('ESLint: apagada, ausente, a aviso y con otras opciones', () => {
  const antes = {
    linterOptions: {},
    rules: {
      'no-console': [2],
      'no-debugger': [2],
      eqeqeq: [2, 'always'],
      '@typescript-eslint/no-unused-vars': [2, {}],
      'prefer-const': [0],
      'no-var': [2],
    },
  };
  const ahora = {
    linterOptions: {},
    rules: {
      'no-console': [1],
      'no-debugger': [0],
      '@typescript-eslint/no-unused-vars': [2, { argsIgnorePattern: '^_' }],
      'prefer-const': [2],
      'no-var': ['error'],
    },
  };
  assert.deepEqual(summary(compare(antes, ahora)), [
    'aviso no-console',
    'apagada no-debugger',
    'apagada eqeqeq',
    'opciones @typescript-eslint/no-unused-vars',
  ]);
});

test('Stylelint: un 0 es una opción, y un mensaje nuevo no cuenta', () => {
  const antes = {
    rules: {
      'rule-empty-line-before': ['always', { except: ['first-nested'] }],
      'selector-max-id': [0],
      'color-no-hex': [true],
      'block-no-empty': [true],
      'custom-property-pattern': ['^[a-z]+$'],
    },
  };
  const ahora = {
    rules: {
      'rule-empty-line-before': null,
      'selector-max-id': [0],
      'color-no-hex': [true, { message: 'Usa un token.' }],
      'block-no-empty': [true, { severity: 'warning' }],
      'custom-property-pattern': ['^[a-z-]+$'],
    },
  };
  assert.deepEqual(summary(compare(antes, ahora)), [
    'apagada rule-empty-line-before',
    'aviso block-no-empty',
    'opciones custom-property-pattern',
  ]);
});

test('Stylelint: defaultSeverity en warning baja todas a aviso', () => {
  const antes = { rules: { 'color-no-hex': [true] } };
  const ahora = {
    defaultSeverity: 'warning',
    rules: { 'color-no-hex': [true] },
  };
  assert.deepEqual(summary(compare(antes, ahora)), ['aviso color-no-hex']);
});

test('oxlint: severidades con palabras y overrides sin resolver', () => {
  // `oxlint --print-config` marca su salida con `categories` y no aplica los
  // overrides al archivo: se comparan por sus `files`.
  const antes = {
    categories: {},
    rules: {
      'eslint/no-console': 'deny',
      'react/jsx-key': 'warn',
      'eslint/eqeqeq': ['deny', 'always'],
    },
    overrides: [
      {
        files: ['src/ui/**'],
        rules: {
          'eslint/no-restricted-imports': ['deny', { patterns: ['x'] }],
          'react/jsx-key': 'deny',
        },
      },
    ],
  };
  const ahora = {
    categories: {},
    rules: {
      'eslint/no-console': 'warn',
      'react/jsx-key': 'deny',
      'eslint/eqeqeq': ['deny', 'smart'],
    },
    overrides: [{ files: ['src/ui/**'], rules: { 'react/jsx-key': 'allow' } }],
  };
  assert.deepEqual(summary(compare(antes, ahora)), [
    'aviso eslint/no-console',
    'opciones eslint/eqeqeq',
    'apagada eslint/no-restricted-imports (src/ui/**)',
    'apagada react/jsx-key (src/ui/**)',
  ]);
});

test('la CLI lista lo que afloja y sale con 1; sin nada, con 0', () => {
  const write = (name, value) => {
    const file = path.join(TMP, name);
    fs.writeFileSync(file, JSON.stringify(value));
    return file;
  };
  const antes = write('antes.json', { rules: { 'color-no-hex': [true] } });
  const ahora = write('ahora.json', { rules: { 'color-no-hex': null } });
  const run = (...files) =>
    spawnSync(process.execPath, [SCRIPT, ...files], { encoding: 'utf8' });
  const loose = run(antes, ahora);
  assert.equal(loose.status, 1);
  assert.match(loose.stdout, /apagada\s+color-no-hex/);
  const same = run(antes, antes);
  assert.equal(same.status, 0);
  assert.equal(run(antes).status, 2, 'sin los dos archivos');
});
