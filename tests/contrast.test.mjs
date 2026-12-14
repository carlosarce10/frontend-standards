import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  contrast,
  parseColor,
  check,
} from '../plugins/frontend-standards/skills/skin/contrast.mjs';

const SCRIPT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../plugins/frontend-standards/skills/skin/contrast.mjs',
);
const close = (actual, expected) =>
  assert.ok(Math.abs(actual - expected) < 0.01, `${actual} ≠ ${expected}`);

test('los extremos y la simetría', () => {
  close(contrast('#000', '#fff'), 21);
  close(contrast('#fff', '#fff'), 1);
  close(contrast('#fff', '#000'), contrast('#000', '#fff'));
});

test('valores conocidos de WCAG', () => {
  // #767676 es el gris más claro que llega a 4.5:1 sobre blanco.
  assert.ok(contrast('#767676', '#ffffff') >= 4.5);
  assert.ok(contrast('#777777', '#ffffff') < 4.5);
});

test('el alfa se compone sobre el fondo', () => {
  // Negro al 60 % sobre blanco se ve como rgb(102, 102, 102).
  close(
    contrast('rgba(0, 0, 0, 0.6)', '#ffffff'),
    contrast('#666666', '#ffffff'),
  );
  close(contrast('#00000099', '#ffffff'), contrast('#666666', '#ffffff'));
});

test('formatos y errores', () => {
  assert.deepEqual(parseColor('#0f8'), { r: 0, g: 255, b: 136, a: 1 });
  assert.deepEqual(parseColor('rgb(15 118 110 / 50%)'), {
    r: 15,
    g: 118,
    b: 110,
    a: 0.5,
  });
  assert.throws(() => parseColor('teal'), /no reconocido/);
  assert.throws(() => contrast('#000', 'rgba(0,0,0,0.5)'), /opaco/);
});

test('check aplica el mínimo de cada par, 4.5 por defecto', () => {
  const [normal, large] = check([
    { fg: '#888888', bg: '#ffffff' },
    { fg: '#888888', bg: '#ffffff', min: 3 },
  ]);
  assert.equal(normal.ok, false);
  assert.equal(large.ok, true);
});

test('la CLI sale con 1 si un par no llega', () => {
  const file = path.join(
    fs.mkdtempSync(path.join(os.tmpdir(), 'frontend-standards-contrast-')),
    'pares.json',
  );
  fs.writeFileSync(
    file,
    JSON.stringify([{ name: 'texto', fg: '#000', bg: '#fff' }]),
  );
  assert.equal(
    spawnSync(process.execPath, [SCRIPT, '--pairs', file]).status,
    0,
  );
  assert.equal(spawnSync(process.execPath, [SCRIPT, '#999', '#fff']).status, 1);
});
