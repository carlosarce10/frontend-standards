// Los hooks con binarios falsos de Prettier, ESLint, oxlint, Stylelint y
// typecheck, para probar su lógica sin instalar nada.
import { test, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HOOKS = path.join(ROOT, 'plugins', 'frontend-standards', 'hooks');
const { STOP_BUDGET_MS } = await import(path.join(HOOKS, 'common.mjs'));
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'frontend-standards-hooks-'));

let project;
let data;
let session = 0;

// Un paquete falso: su `bin` (`binName`) corre `body` con los argumentos.
function fakeBin(pkg, body, binName = pkg) {
  const dir = path.join(project, 'node_modules', pkg);
  fs.mkdirSync(path.join(dir, 'bin'), { recursive: true });
  fs.writeFileSync(
    path.join(dir, 'package.json'),
    JSON.stringify({ name: pkg, bin: { [binName]: './bin/cli.mjs' } }),
  );
  fs.writeFileSync(
    path.join(dir, 'bin', 'cli.mjs'),
    `import fs from 'node:fs';\nconst files = process.argv.slice(2).filter((a) => !a.startsWith('-') && fs.existsSync(a));\n${body}\n`,
  );
}

function hook(name, input, env = {}) {
  return spawnSync(process.execPath, [path.join(HOOKS, name)], {
    input: JSON.stringify(input),
    encoding: 'utf8',
    env: { ...process.env, CLAUDE_PLUGIN_DATA: data, ...env },
  });
}

// Anota los archivos en la lista de la sesión, como al editarlos.
function edit(id, ...rels) {
  for (const rel of rels) {
    hook('format.mjs', {
      session_id: id,
      tool_input: { file_path: path.join(project, rel) },
    });
  }
}

// Un oxlint falso que guarda sus argumentos y falla con BADOX.
function fakeOxlint() {
  write('.oxlintrc.json', '{}\n');
  fakeBin(
    'oxlint',
    "fs.writeFileSync('oxlint-args.json', JSON.stringify(process.argv.slice(2))); const bad = files.filter((f) => fs.readFileSync(f, 'utf8').includes('BADOX')); if (bad.length) { console.log(bad.map((f) => f + ': regla de oxlint').join('\\n')); process.exit(1); }",
  );
}
const oxlintArgs = () =>
  JSON.parse(fs.readFileSync(path.join(project, 'oxlint-args.json'), 'utf8'));

function write(rel, content) {
  const file = path.join(project, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
  return file;
}

const listFile = (id) => path.join(data, 'edited', `${id}.tsv`);

// El standard.json de un proyecto que adoptó este estándar, con `extra` encima.
const writeStandard = (extra = {}) =>
  write(
    '.claude/standard.json',
    JSON.stringify({
      estandar: 'frontend-standards',
      version: '0.1.0',
      reglas: ['ux'],
      ...extra,
    }),
  );

beforeEach(() => {
  const dir = fs.mkdtempSync(path.join(TMP, 'case-'));
  project = path.join(dir, 'project');
  data = path.join(dir, 'data');
  session += 1;
  writeStandard();
  write(
    'package.json',
    JSON.stringify({ scripts: { typecheck: 'node typecheck.mjs' } }),
  );
  write('eslint.config.js', 'export default [];\n');
  write('stylelint.config.js', 'export default {};\n');
  write(
    'typecheck.mjs',
    "import fs from 'node:fs';\nif (fs.readFileSync('src/a.ts', 'utf8').includes('TYPEERR')) { console.error('TS2322 en src/a.ts'); process.exit(1); }\n",
  );
  fakeBin(
    'prettier',
    "for (const f of files) { const t = fs.readFileSync(f, 'utf8'); if (t.includes('SYNTAX')) { console.error('SyntaxError en ' + f); process.exit(2); } fs.writeFileSync(f, t.trimEnd() + '\\n// formateado\\n'); }",
  );
  fakeBin(
    'eslint',
    "const bad = files.filter((f) => fs.readFileSync(f, 'utf8').includes('BADJS')); if (bad.length) { console.log(bad.map((f) => f + ': regla rota').join('\\n')); process.exit(1); }",
  );
  fakeBin(
    'stylelint',
    "const bad = files.filter((f) => fs.readFileSync(f, 'utf8').includes('BADCSS')); if (bad.length) { console.log(bad.map((f) => f + ': estilo roto').join('\\n')); process.exit(2); }",
  );
});

after(() => fs.rmSync(TMP, { recursive: true, force: true }));

test('format: formatea y anota el archivo en un proyecto adoptado', () => {
  const file = write('src/a.ts', 'const a = 1;');
  const r = hook('format.mjs', {
    session_id: `s${session}`,
    tool_input: { file_path: file },
  });
  assert.equal(r.status, 0, r.stderr);
  assert.match(fs.readFileSync(file, 'utf8'), /formateado/);
  assert.equal(
    fs.readFileSync(listFile(`s${session}`), 'utf8'),
    `${project}\tsrc${path.sep}a.ts\n`,
  );
});

test('format: fuera de un proyecto adoptado no hace nada', () => {
  fs.rmSync(path.join(project, '.claude'), { recursive: true });
  const file = write('src/a.ts', 'const a = 1;');
  const r = hook('format.mjs', {
    session_id: `s${session}`,
    tool_input: { file_path: file },
  });
  assert.equal(r.status, 0);
  assert.equal(fs.readFileSync(file, 'utf8'), 'const a = 1;');
  assert.ok(!fs.existsSync(listFile(`s${session}`)));
});

test('format: un error de sintaxis llega a Claude con exit 2', () => {
  const file = write('src/a.ts', 'SYNTAX');
  const r = hook('format.mjs', {
    session_id: `s${session}`,
    tool_input: { file_path: file },
  });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /Prettier no pudo formatear/);
});

test('verify: sin fallos deja terminar y limpia la lista', () => {
  const id = `s${session}`;
  hook('format.mjs', {
    session_id: id,
    tool_input: { file_path: write('src/a.ts', 'ok') },
  });
  hook('format.mjs', {
    session_id: id,
    tool_input: { file_path: write('src/b.scss', '.b {}') },
  });
  const r = hook('verify.mjs', { session_id: id });
  assert.equal(r.status, 0, r.stderr);
  assert.ok(!fs.existsSync(listFile(id)));
});

test('verify: lint y estilos rotos bloquean el final con el detalle', () => {
  const id = `s${session}`;
  hook('format.mjs', {
    session_id: id,
    tool_input: { file_path: write('src/a.ts', 'BADJS') },
  });
  hook('format.mjs', {
    session_id: id,
    tool_input: { file_path: write('src/b.vue', 'BADCSS') },
  });
  const r = hook('verify.mjs', { session_id: id });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /ESLint[\s\S]*src\/a\.ts: regla rota/);
  assert.match(r.stderr, /Stylelint[\s\S]*src\/b\.vue: estilo roto/);
  assert.ok(
    fs.existsSync(listFile(id)),
    'la lista se queda para volver a comprobar',
  );
});

test('verify: bloquea una sola vez por turno', () => {
  const id = `s${session}`;
  hook('format.mjs', {
    session_id: id,
    tool_input: { file_path: write('src/a.ts', 'BADJS') },
  });
  const r = hook('verify.mjs', { session_id: id, stop_hook_active: true });
  assert.equal(r.status, 0);
  assert.ok(fs.existsSync(listFile(id)));
});

test('verify: el typecheck corre sólo si se tocó TypeScript o Vue', () => {
  const id = `s${session}`;
  write('src/a.ts', 'TYPEERR');
  hook('format.mjs', {
    session_id: id,
    tool_input: { file_path: write('src/b.scss', '.b {}') },
  });
  assert.equal(
    hook('verify.mjs', { session_id: id }).status,
    0,
    'sólo SCSS: no corre',
  );

  hook('format.mjs', {
    session_id: id,
    tool_input: { file_path: path.join(project, 'src/a.ts') },
  });
  const r = hook('verify.mjs', { session_id: id });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /npm run typecheck[\s\S]*TS2322/);
});

test('verify: el typecheck se apaga con comprobaciones, o si no hay script', () => {
  const id = `s${session}`;
  write('src/a.ts', 'TYPEERR');
  writeStandard({ comprobaciones: { typecheck: false } });
  hook('format.mjs', {
    session_id: id,
    tool_input: { file_path: path.join(project, 'src/a.ts') },
  });
  assert.equal(hook('verify.mjs', { session_id: id }).status, 0);

  writeStandard();
  write('package.json', JSON.stringify({ scripts: {} }));
  hook('format.mjs', {
    session_id: id,
    tool_input: { file_path: path.join(project, 'src/a.ts') },
  });
  assert.equal(hook('verify.mjs', { session_id: id }).status, 0);
});

test('verify: sin configuración de ESLint o Stylelint no los corre', () => {
  fs.rmSync(path.join(project, 'eslint.config.js'));
  fs.rmSync(path.join(project, 'stylelint.config.js'));
  write('src/a.ts', 'ok'); // para que el typecheck falso pase
  const id = `s${session}`;
  hook('format.mjs', {
    session_id: id,
    tool_input: { file_path: write('src/a.vue', 'BADJS BADCSS') },
  });
  assert.equal(hook('verify.mjs', { session_id: id }).status, 0);
});

test('verify: con `lint: false` no corre ESLint ni Stylelint', () => {
  writeStandard({ comprobaciones: { lint: false } });
  const id = `s${session}`;
  hook('format.mjs', {
    session_id: id,
    tool_input: { file_path: write('src/a.ts', 'BADJS') },
  });
  assert.equal(hook('verify.mjs', { session_id: id }).status, 0);
});

test('con el standard.json de otro estándar, los hooks no hacen nada', () => {
  // Sin `estandar`, como en un repo que sigue otro estándar con el mismo archivo.
  for (const standard of [
    { version: '3.1.1', reglas: ['common'] },
    { estandar: 'otro', version: '0.1.0', reglas: ['ux'] },
  ]) {
    write('.claude/standard.json', JSON.stringify(standard));
    const id = `s${session}-${standard.estandar ?? 'sin-marca'}`;
    const file = write('src/a.ts', 'BADJS');
    const r = hook('format.mjs', {
      session_id: id,
      tool_input: { file_path: file },
    });
    assert.equal(r.status, 0);
    assert.equal(fs.readFileSync(file, 'utf8'), 'BADJS', 'sin formatear');
    assert.ok(!fs.existsSync(listFile(id)), 'sin anotar');
    assert.equal(hook('verify.mjs', { session_id: id }).status, 0);
  }
});

test('verify: no revisa un proyecto que dejó de ser de este estándar', () => {
  const id = `s${session}`;
  hook('format.mjs', {
    session_id: id,
    tool_input: { file_path: write('src/a.ts', 'BADJS') },
  });
  write(
    '.claude/standard.json',
    JSON.stringify({ version: '3.1.1', reglas: ['common'] }),
  );
  assert.equal(hook('verify.mjs', { session_id: id }).status, 0);
});

test('format: manda el standard.json más cercano, aunque un padre sea de este estándar', () => {
  write(
    'vendor/otro/.claude/standard.json',
    JSON.stringify({ version: '3.1.1', reglas: ['common'] }),
  );
  const file = write('vendor/otro/src/a.ts', 'const a = 1;');
  const r = hook('format.mjs', {
    session_id: `s${session}`,
    tool_input: { file_path: file },
  });
  assert.equal(r.status, 0);
  assert.equal(fs.readFileSync(file, 'utf8'), 'const a = 1;');
  assert.ok(!fs.existsSync(listFile(`s${session}`)));
});

test('format: con `formato: false` no formatea, pero anota para el Stop', () => {
  writeStandard({ comprobaciones: { formato: false } });
  const file = write('src/a.ts', 'const a = 1;');
  const r = hook('format.mjs', {
    session_id: `s${session}`,
    tool_input: { file_path: file },
  });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(fs.readFileSync(file, 'utf8'), 'const a = 1;');
  assert.equal(
    fs.readFileSync(listFile(`s${session}`), 'utf8'),
    `${project}\tsrc${path.sep}a.ts\n`,
  );
});

test('verify: oxlint revisa JS y TS, nunca un .vue', () => {
  fakeOxlint();
  write('src/a.ts', 'ok'); // para que el typecheck falso pase
  write('src/b.tsx', 'BADOX');
  write('src/c.vue', 'BADOX');
  const id = `s${session}`;
  edit(id, 'src/a.ts', 'src/b.tsx', 'src/c.vue');
  const r = hook('verify.mjs', { session_id: id });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /oxlint[\s\S]*src\/b\.tsx: regla de oxlint/);
  const args = oxlintArgs();
  for (const flag of [
    '--deny-warnings',
    '--no-error-on-unmatched-pattern',
    '--format=unix',
  ]) {
    assert.ok(args.includes(flag), `falta ${flag}`);
  }
  assert.ok(!args.includes('--type-aware'), 'sin tsgolint no hay tipos');
  assert.ok(!args.some((a) => a.endsWith('.vue')), 'un .vue no va a oxlint');
});

test('verify: con oxlint-tsgolint instalado, oxlint corre con tipos', () => {
  fakeOxlint();
  fakeBin('oxlint-tsgolint', '', 'tsgolint');
  write('src/a.ts', 'ok');
  const id = `s${session}`;
  edit(id, 'src/a.ts');
  assert.equal(hook('verify.mjs', { session_id: id }).status, 0);
  assert.ok(oxlintArgs().includes('--type-aware'));
});

test('verify: sin configuración de oxlint no lo corre', () => {
  fakeOxlint();
  fs.rmSync(path.join(project, '.oxlintrc.json'));
  write('src/a.ts', 'ok');
  write('src/b.ts', 'BADOX');
  const id = `s${session}`;
  edit(id, 'src/b.ts');
  assert.equal(hook('verify.mjs', { session_id: id }).status, 0);
  assert.ok(!fs.existsSync(path.join(project, 'oxlint-args.json')));
});

test('verify: un solo plazo para todo; lo que no cabe no bloquea y se avisa', () => {
  fakeBin('eslint', 'await new Promise((r) => setTimeout(r, 10_000));');
  write('src/a.ts', 'ok');
  write('src/b.scss', 'BADCSS');
  const id = `s${session}`;
  edit(id, 'src/a.ts', 'src/b.scss');
  const start = Date.now();
  const r = hook(
    'verify.mjs',
    { session_id: id },
    { FRONTEND_STANDARDS_STOP_BUDGET_MS: '1500' },
  );
  assert.ok(Date.now() - start < 6_000, 'el plazo corta el ESLint lento');
  assert.equal(r.status, 0, r.stderr);
  const { systemMessage } = JSON.parse(r.stdout);
  assert.match(systemMessage, /Sin tiempo para: ESLint[\s\S]*Stylelint/);
  assert.ok(!fs.existsSync(listFile(id)));
});

test('el plazo del Stop cabe, con margen, en su timeout de hooks.json', () => {
  const { hooks } = JSON.parse(
    fs.readFileSync(path.join(HOOKS, 'hooks.json'), 'utf8'),
  );
  const [stop] = hooks.Stop[0].hooks;
  assert.match(stop.args.join(' '), /verify\.mjs/);
  assert.ok(
    STOP_BUDGET_MS + 15_000 <= stop.timeout * 1000,
    `${STOP_BUDGET_MS} ms de plazo con un timeout de ${stop.timeout} s`,
  );
});
