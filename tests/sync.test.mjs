import { test, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  plan,
  apply,
  conjuntoDe,
  SyncError,
} from '../plugins/frontend-standards/skills/sync-rules/sync.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REAL_BASE = path.join(
  ROOT,
  'plugins',
  'frontend-standards',
  'rules',
  'base',
);
const SCRIPT = path.join(
  ROOT,
  'plugins',
  'frontend-standards',
  'skills',
  'sync-rules',
  'sync.mjs',
);
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'frontend-standards-sync-'));

let proyecto;
let base;

const rules = () => path.join(proyecto, '.claude', 'rules');
const rule = (file) => path.join(rules(), file);
const standard = () =>
  JSON.parse(
    fs.readFileSync(path.join(proyecto, '.claude', 'standard.json'), 'utf8'),
  );
function writeStandard(
  reglas,
  version = '0.0.0',
  estandar = 'frontend-standards',
) {
  fs.mkdirSync(path.join(proyecto, '.claude'), { recursive: true });
  fs.writeFileSync(
    path.join(proyecto, '.claude', 'standard.json'),
    JSON.stringify({ estandar, version, reglas }),
  );
}
const count = (conjunto) =>
  fs
    .readdirSync(path.join(REAL_BASE, conjunto))
    .filter((f) => f.endsWith('.md')).length;

beforeEach(() => {
  const dir = fs.mkdtempSync(path.join(TMP, 'case-'));
  proyecto = path.join(dir, 'proyecto');
  base = path.join(dir, 'base');
  fs.mkdirSync(proyecto, { recursive: true });
  fs.cpSync(REAL_BASE, base, { recursive: true });
});

after(() => fs.rmSync(TMP, { recursive: true, force: true }));

test('copia planas las rules de los conjuntos declarados y sube la versión', () => {
  writeStandard(['common', 'ux']);
  fs.mkdirSync(rules(), { recursive: true });
  fs.writeFileSync(
    rule('skin.md'),
    '---\n# conjunto: project · propia\npaths:\n  - "**/*.vue"\n---\n',
  );

  const result = plan({ proyecto, base });
  assert.equal(result.nuevas.length, count('common') + count('ux'));
  apply(result);

  assert.equal(conjuntoDe(fs.readFileSync(rule('docs.md'), 'utf8')), 'common');
  assert.equal(conjuntoDe(fs.readFileSync(rule('buttons.md'), 'utf8')), 'ux');
  assert.ok(!fs.existsSync(rule('components.md')), 'vue no se pidió');
  assert.match(fs.readFileSync(rule('skin.md'), 'utf8'), /project/);
  // El proyecto partía de la 0.0.0 y queda en la de la base.
  const baseVersion = JSON.parse(
    fs.readFileSync(path.join(base, 'standard.json'), 'utf8'),
  ).version;
  assert.notEqual(baseVersion, '0.0.0');
  assert.equal(standard().version, baseVersion);

  const again = plan({ proyecto, base });
  assert.equal(again.nuevas.length + again.actualizadas.length, 0);
  assert.equal(again.iguales.length, count('common') + count('ux'));
});

test('actualiza lo que cambió en la base', () => {
  writeStandard(['ux']);
  apply(plan({ proyecto, base }));
  fs.appendFileSync(path.join(base, 'ux', 'buttons.md'), '\n- Regla nueva.\n');

  const result = plan({ proyecto, base });
  assert.deepEqual(result.actualizadas, ['buttons.md']);
  apply(result);
  assert.match(fs.readFileSync(rule('buttons.md'), 'utf8'), /Regla nueva/);
});

test('una rule del proyecto con el mismo nombre es un choque y no se pisa', () => {
  writeStandard(['ux']);
  fs.mkdirSync(rules(), { recursive: true });
  const propia =
    '---\n# conjunto: project · propia\npaths:\n  - "x"\n---\nMía\n';
  fs.writeFileSync(rule('cards.md'), propia);

  const result = plan({ proyecto, base });
  assert.deepEqual(result.choques, [{ file: 'cards.md', conjunto: 'project' }]);
  apply(result);
  assert.equal(fs.readFileSync(rule('cards.md'), 'utf8'), propia);
});

test('las sobrantes se listan y sólo se borran si se pide', () => {
  writeStandard(['common', 'ux']);
  apply(plan({ proyecto, base }));
  writeStandard(['common']);

  const result = plan({ proyecto, base });
  assert.equal(result.sobrantes.length, count('ux'));
  apply(result);
  assert.ok(fs.existsSync(rule('buttons.md')));

  apply(plan({ proyecto, base }), { borrarSobrantes: true });
  assert.ok(!fs.existsSync(rule('buttons.md')));
  assert.ok(fs.existsSync(rule('docs.md')));
});

// E-47: `forms.md` era de `ux`. Al sincronizar, un proyecto que ya la tenía ve
// adónde se fue y, si declara el conjunto nuevo, se actualiza en su sitio.
test('una rule que cambió de conjunto se dice, y con el nuevo se actualiza', () => {
  const vieja = '---\n# conjunto: ux · base\npaths:\n  - "x"\n---\nAntes\n';
  writeStandard(['ux']);
  fs.mkdirSync(rules(), { recursive: true });
  fs.writeFileSync(rule('forms.md'), vieja);

  assert.deepEqual(plan({ proyecto, base }).sobrantes, [
    { file: 'forms.md', conjunto: 'ux', ahora: 'forms' },
  ]);
  const cli = spawnSync(
    process.execPath,
    [SCRIPT, '--proyecto', proyecto, '--base', base],
    { encoding: 'utf8' },
  );
  assert.match(cli.stdout, /forms\.md \(era de «ux» y ahora es de «forms»/);

  writeStandard(['ux', 'forms']);
  const result = plan({ proyecto, base });
  assert.deepEqual(result.sobrantes, []);
  assert.deepEqual(result.actualizadas, ['forms.md']);
  apply(result);
  assert.equal(conjuntoDe(fs.readFileSync(rule('forms.md'), 'utf8')), 'forms');
});

test('errores de configuración claros', () => {
  assert.throws(() => plan({ proyecto, base }), /no sigue el estándar/);
  writeStandard(['ux', 'angular']);
  assert.throws(
    () => plan({ proyecto, base }),
    (e) => e instanceof SyncError && /no tiene: angular/.test(e.message),
  );
  writeStandard([]);
  assert.throws(() => plan({ proyecto, base }), /al menos un conjunto/);
});

test('la CLI informa sin --aplicar y escribe con él', () => {
  writeStandard(['playwright']);
  const run = (...args) =>
    spawnSync(
      process.execPath,
      [SCRIPT, '--proyecto', proyecto, '--base', base, ...args],
      { encoding: 'utf8' },
    );

  const dry = run();
  assert.equal(dry.status, 0);
  assert.match(dry.stdout, /sin aplicar[\s\S]*Nuevas \(1\): e2e\.md/);
  assert.ok(!fs.existsSync(rule('e2e.md')));

  assert.equal(run('--aplicar').status, 0);
  assert.ok(fs.existsSync(rule('e2e.md')));
  assert.equal(run('--opcion-rara').status, 1);
});

test('se niega con el standard.json de otro estándar', () => {
  writeStandard(['common'], '3.1.1', null); // sin marca
  assert.throws(
    () => plan({ proyecto, base }),
    (e) => e instanceof SyncError && /no dice de qué estándar/.test(e.message),
  );
  writeStandard(['common'], '3.1.1', 'otro');
  assert.throws(
    () => plan({ proyecto, base }),
    (e) => e instanceof SyncError && /del estándar «otro»/.test(e.message),
  );
  assert.ok(!fs.existsSync(rules()), 'no escribió nada');
});
