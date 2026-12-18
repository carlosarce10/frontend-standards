// Los hooks con binarios falsos de Prettier, ESLint, oxlint, Stylelint y
// typecheck, para probar su lógica sin instalar nada. Al final, el hook de
// formato con el Prettier de verdad: lo que decide si un archivo estaba
// formateado en HEAD es su salida, y eso un binario falso no lo prueba.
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

// Git sin la configuración de la máquina, sin las variables de un hook de git
// que esté corriendo las pruebas y con una identidad propia para los commits.
const GIT_ENV = {
  ...Object.fromEntries(
    Object.entries(process.env).filter(([name]) => !name.startsWith('GIT_')),
  ),
  GIT_CONFIG_GLOBAL: os.devNull,
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'Prueba',
  GIT_AUTHOR_EMAIL: 'prueba@example.invalid',
  GIT_COMMITTER_NAME: 'Prueba',
  GIT_COMMITTER_EMAIL: 'prueba@example.invalid',
};

function git(cwd, ...args) {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8', env: GIT_ENV });
  assert.equal(r.status, 0, `git ${args.join(' ')}: ${r.stderr}`);
}

// Deja esas rutas en HEAD. La primera vez crea el repo en `cwd`.
function commit(cwd, ...rels) {
  if (!fs.existsSync(path.join(cwd, '.git'))) {
    git(cwd, 'init', '-q', '-b', 'main');
  }
  git(cwd, 'add', '--', ...rels);
  git(cwd, 'commit', '-q', '-m', 'prueba');
}

function hook(name, input, env = {}) {
  return spawnSync(process.execPath, [path.join(HOOKS, name)], {
    input: JSON.stringify(input),
    encoding: 'utf8',
    env: { ...GIT_ENV, CLAUDE_PLUGIN_DATA: data, ...env },
  });
}

// El Prettier falso: formatear es añadir `// formateado` al final, una sola
// vez. Como el de verdad, por stdin devuelve el texto formateado, con `--check`
// no escribe y sale con 1 si falta formatear, y ante un error de sintaxis sale
// con 2.
const FAKE_PRETTIER = `
const fmt = (t) =>
  t.includes('// formateado') ? t : t.trimEnd() + '\\n// formateado\\n';
const parse = (t, name) => {
  if (!t.includes('SYNTAX')) return;
  console.error('SyntaxError en ' + name);
  process.exit(2);
};
if (process.argv.includes('--stdin-filepath')) {
  const t = fs.readFileSync(0, 'utf8');
  parse(t, '(stdin)');
  process.stdout.write(fmt(t));
} else {
  for (const f of files) {
    const t = fs.readFileSync(f, 'utf8');
    parse(t, f);
    if (!process.argv.includes('--check')) fs.writeFileSync(f, fmt(t));
    else if (fmt(t) !== t) process.exitCode = 1;
  }
}`;
const FORMATTED = (text) => `${text}\n// formateado\n`;

// Cambia el Prettier falso del proyecto por el instalado en este repo.
const REAL_PRETTIER = path.join(ROOT, 'node_modules', 'prettier');
const needsPrettier = {
  skip:
    !fs.existsSync(path.join(REAL_PRETTIER, 'package.json')) &&
    'sin node_modules: corre npm install',
};
function realPrettier() {
  const link = path.join(project, 'node_modules', 'prettier');
  fs.rmSync(link, { recursive: true });
  fs.symlinkSync(REAL_PRETTIER, link, 'junction');
}

const formatHook = (file) =>
  hook('format.mjs', {
    session_id: `s${session}`,
    tool_input: { file_path: file },
  });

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
  fakeBin('prettier', FAKE_PRETTIER);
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

test('format: un archivo que no estaba formateado en HEAD se queda como está', () => {
  write('src/a.ts', 'const a = 1;');
  commit(project, 'src/a.ts');
  const file = write('src/a.ts', 'const a = 2;');
  const r = formatHook(file);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(fs.readFileSync(file, 'utf8'), 'const a = 2;', 'sin formatear');
  assert.equal(
    fs.readFileSync(listFile(`s${session}`), 'utf8'),
    `${project}\tsrc${path.sep}a.ts\n`,
    'anotado para el Stop',
  );

  // Con el formateo ya en HEAD, lo que se edita vuelve a formatearse.
  write('src/a.ts', FORMATTED('const a = 2;'));
  commit(project, 'src/a.ts');
  write('src/a.ts', 'const a = 3;');
  assert.equal(formatHook(file).status, 0);
  assert.equal(fs.readFileSync(file, 'utf8'), FORMATTED('const a = 3;'));
});

test('format: un archivo que ya estaba formateado en HEAD se formatea', () => {
  write('src/a.ts', FORMATTED('const a = 1;'));
  commit(project, 'src/a.ts');
  const file = write('src/a.ts', 'const a = 2;');
  assert.equal(formatHook(file).status, 0);
  assert.equal(fs.readFileSync(file, 'utf8'), FORMATTED('const a = 2;'));
});

test('format: un archivo nuevo en un repo se formatea', () => {
  write('src/a.ts', 'const a = 1;');
  commit(project, 'src/a.ts');
  const file = write('src/b.ts', 'const b = 1;');
  assert.equal(formatHook(file).status, 0);
  assert.equal(fs.readFileSync(file, 'utf8'), FORMATTED('const b = 1;'));
});

test('format: el proyecto puede ser una carpeta dentro del repo', () => {
  write('src/a.ts', 'const a = 1;');
  commit(path.dirname(project), 'project/src/a.ts');
  const file = write('src/a.ts', 'const a = 2;');
  assert.equal(formatHook(file).status, 0);
  assert.equal(fs.readFileSync(file, 'utf8'), 'const a = 2;');
});

test('format: el error de sintaxis llega también en un archivo que no formatea', () => {
  write('src/a.ts', 'const a = 1;');
  commit(project, 'src/a.ts');
  const file = write('src/a.ts', 'SYNTAX');
  const r = formatHook(file);
  assert.equal(r.status, 2);
  assert.match(r.stderr, /Prettier no pudo leer src\/a\.ts[\s\S]*SyntaxError/);
  assert.equal(fs.readFileSync(file, 'utf8'), 'SYNTAX');
});

test(
  'format, con Prettier: lo que no estaba formateado en HEAD no cambia',
  needsPrettier,
  () => {
    realPrettier();
    write('.prettierignore', 'src/ignorado.ts\n');
    const head = {
      'src/viejo.ts': 'const a   =   1\n',
      'src/limpio.ts': 'const a = 1;\n',
      'src/ignorado.ts': 'const a   =   1\n',
      'src/roto.ts': 'const = ;\n',
      'notas.xyz': 'lo   que sea\n',
    };
    for (const [rel, text] of Object.entries(head)) write(rel, text);
    commit(project, '.prettierignore', ...Object.keys(head));

    // Lo que la sesión deja en cada archivo, y cómo queda tras el hook.
    const edited = 'const b   =   2\n';
    const cases = {
      'src/viejo.ts': edited, // sin formatear en HEAD: se queda
      'src/limpio.ts': 'const b = 2;\n', // formateado en HEAD: se formatea
      'src/ignorado.ts': edited, // en .prettierignore: nunca
      'src/roto.ts': 'const b = 2;\n', // HEAD no se pudo leer: se formatea
      'src/nuevo.ts': 'const b = 2;\n', // no está en HEAD: se formatea
      'notas.xyz': edited, // tipo que Prettier no conoce: nunca
    };
    for (const [rel, after] of Object.entries(cases)) {
      const file = write(rel, edited);
      const r = formatHook(file);
      assert.equal(r.status, 0, `${rel}: ${r.stderr}`);
      assert.equal(fs.readFileSync(file, 'utf8'), after, rel);
    }
  },
);

test(
  'format, con Prettier: un error de sintaxis o de configuración llega a Claude',
  needsPrettier,
  () => {
    realPrettier();
    write('src/viejo.ts', 'const a   =   1\n');
    write('src/limpio.ts', 'const a = 1;\n');
    commit(project, 'src/viejo.ts', 'src/limpio.ts');

    for (const rel of ['src/viejo.ts', 'src/limpio.ts']) {
      const r = formatHook(write(rel, 'const = ;\n'));
      assert.equal(r.status, 2, rel);
      assert.match(r.stderr, /Prettier no pudo[\s\S]*SyntaxError/, rel);
    }

    // Una opción inválida hace salir a Prettier con 1, como un archivo sin
    // formatear: el hook no la puede tomar por eso y callarse.
    write('.prettierrc', '{ "printWidth": "ancho" }');
    for (const rel of ['src/viejo.ts', 'src/limpio.ts']) {
      const r = formatHook(write(rel, 'const b   =   2\n'));
      assert.equal(r.status, 2, rel);
      assert.match(
        r.stderr,
        /Prettier no pudo formatear[\s\S]*printWidth/,
        rel,
      );
    }
  },
);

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
