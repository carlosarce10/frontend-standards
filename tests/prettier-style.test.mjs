// `adopt` saca `semi`, `singleQuote` y `printWidth` del estilo que ya tiene el
// código de un proyecto sin Prettier (skills/adopt/prettier-style.mjs).
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  prettierStyle,
  StyleError,
} from '../plugins/frontend-standards/skills/adopt/prettier-style.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(
  ROOT,
  'plugins',
  'frontend-standards',
  'skills',
  'adopt',
  'prettier-style.mjs',
);
// Dentro del repo, para que el script encuentre su Prettier; tests/.tmp/ no se
// formatea ni se sube.
const installed = fs.existsSync(path.join(ROOT, 'node_modules', 'prettier'));
const prettier = installed ? await import('prettier') : null;
const needsDeps = { skip: !installed && 'sin node_modules: corre npm install' };
fs.mkdirSync(path.join(ROOT, 'tests', '.tmp'), { recursive: true });
const BASE = fs.mkdtempSync(path.join(ROOT, 'tests', '.tmp', 'style-'));
after(() => fs.rmSync(BASE, { recursive: true, force: true }));

// Cadenas y sentencias, un renglón de 87 columnas (se parte a 80) y una firma
// de 101 (se une a 120): cada opción cambia algún archivo.
const CODE = {
  'src/greeting.ts':
    "export const greeting = (name: string) => 'hola, ' + name + ', qué tal el día por aquí'\n",
  'src/sum.ts':
    'export function addAll(first: number, second: number, third: number, fourth: number, fifth: number) {\n  return first + second + third + fourth + fifth\n}\n',
};
const CIEN = { printWidth: 100, semi: false, singleQuote: true };
const DEFECTO = { printWidth: 80, semi: true, singleQuote: false };

function write(dir, rel, text) {
  fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
  fs.writeFileSync(path.join(dir, rel), text);
}

async function project(name, style, extra = {}) {
  const dir = path.join(BASE, name);
  for (const [rel, text] of Object.entries(CODE)) {
    write(dir, rel, await prettier.format(text, { filepath: rel, ...style }));
  }
  for (const [rel, text] of Object.entries(extra)) write(dir, rel, text);
  return dir;
}

const chosen = ({ printWidth, semi, singleQuote }) => ({
  printWidth,
  semi,
  singleQuote,
});

test(
  'elige el estilo con el que ya está escrito el código',
  needsDeps,
  async () => {
    const r = await prettierStyle({ proyecto: await project('cien', CIEN) });
    assert.deepEqual(chosen(r), CIEN);
    assert.equal(r.cambian, 0);
    assert.equal(r.archivos, 2);
    // Cualquier otra combinación cambiaría algo: las tres opciones cuentan.
    for (const c of r.candidatos) {
      const same = JSON.stringify(chosen(c)) === JSON.stringify(CIEN);
      assert.equal(c.cambian === 0, same, JSON.stringify(c));
    }
  },
);

test('con el estilo por defecto de Prettier, ése', needsDeps, async () => {
  const r = await prettierStyle({
    proyecto: await project('defecto', DEFECTO),
  });
  assert.deepEqual(chosen(r), DEFECTO);
  assert.equal(r.cambian, 0);
});

test(
  'si nada distingue un estilo de otro, el de Prettier',
  needsDeps,
  async () => {
    const proyecto = path.join(BASE, 'empate');
    write(proyecto, 'data.json', '{ "a": 1 }\n');
    const r = await prettierStyle({ proyecto });
    assert.deepEqual(chosen(r), DEFECTO);
    assert.equal(r.archivos, 1);
  },
);

test(
  'no cuenta lo que ignoran .gitignore y .prettierignore',
  needsDeps,
  async () => {
    const proyecto = await project('ignorados', CIEN, {
      '.gitignore': 'dist/\n',
      '.prettierignore': 'src/generated.ts\n',
      'dist/bundle.js': 'var a = "x";\n',
      'src/generated.ts': 'export const a = "x";\n',
    });
    const r = await prettierStyle({ proyecto });
    assert.deepEqual(chosen(r), CIEN);
    assert.equal(r.archivos, 2);
    assert.equal(r.cambian, 0);
  },
);

test('sin Prettier instalado, lo dice y sale con 1', async () => {
  const proyecto = fs.mkdtempSync(path.join(os.tmpdir(), 'fs-style-'));
  try {
    await assert.rejects(prettierStyle({ proyecto }), StyleError);
    const r = spawnSync(process.execPath, [SCRIPT, '--proyecto', proyecto], {
      encoding: 'utf8',
    });
    assert.equal(r.status, 1);
    assert.match(r.stderr, /no tiene Prettier instalado/);
  } finally {
    fs.rmSync(proyecto, { recursive: true, force: true });
  }
});
