// Los paquetes por stack (stacks/<stack>/stack.json) y el detector que usa
// `adopt`: cada paquete apunta a conjuntos y archivos que existen, y el
// detector lee bien proyectos de cada stack.
import { test, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  detect,
  stacks,
  DetectError,
} from '../plugins/frontend-standards/skills/adopt/detect.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PLUGIN = path.join(ROOT, 'plugins', 'frontend-standards');
const BASE = path.join(PLUGIN, 'rules', 'base');
const SCRIPT = path.join(PLUGIN, 'skills', 'adopt', 'detect.mjs');
const TMP = fs.mkdtempSync(
  path.join(os.tmpdir(), 'frontend-standards-stacks-'),
);
const conjuntosBase = Object.keys(
  JSON.parse(fs.readFileSync(path.join(BASE, 'standard.json'), 'utf8'))
    .conjuntos,
);

let proyecto;

function project(manifest, files = {}) {
  fs.writeFileSync(
    path.join(proyecto, 'package.json'),
    JSON.stringify(manifest),
  );
  for (const [rel, content] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(proyecto, rel)), { recursive: true });
    fs.writeFileSync(path.join(proyecto, rel), content);
  }
}

beforeEach(() => {
  proyecto = fs.mkdtempSync(path.join(TMP, 'case-'));
});

after(() => fs.rmSync(TMP, { recursive: true, force: true }));

test('cada stack.json apunta a conjuntos y archivos que existen', () => {
  const all = stacks();
  assert.deepEqual(
    all.map((s) => s.stack),
    fs.readdirSync(path.join(PLUGIN, 'stacks')).sort(),
    'una carpeta de stacks/ por stack.json, con el mismo nombre',
  );
  for (const s of all) {
    assert.ok(s.detecta.length, `${s.stack}: detecta vacío`);
    assert.ok(s.vocabulario.length, `${s.stack}: vocabulario vacío`);
    assert.ok(['eslint', 'oxlint'].includes(s.lint), `${s.stack}: lint`);
    for (const { conjunto } of s.conjuntos) {
      assert.ok(conjuntosBase.includes(conjunto), `${s.stack}: ${conjunto}`);
    }
    for (const file of [s.scripts, s.claude, ...s.copia.map((c) => c.de)]) {
      assert.ok(fs.existsSync(path.join(s.dir, file)), `${s.stack}: ${file}`);
    }
    assert.deepEqual(
      Object.keys(s.stylelint).sort(),
      ['themeTriplets', 'vendorClasses', 'vue'],
      `${s.stack}: stylelint`,
    );
    // Cada paso de verify es un script del paquete, salvo el build del proyecto.
    const pkg = JSON.parse(
      fs.readFileSync(path.join(s.dir, s.scripts), 'utf8'),
    );
    for (const step of pkg.verify) {
      assert.ok(step === 'build' || step in pkg.scripts, `${s.stack}: ${step}`);
    }
  }
});

test('la plantilla de TECH-DEBT cuenta cada paso de verify que da hallazgos', () => {
  // El commit de la adopción lleva los números de la línea base, también los
  // de lo que se paga en la rama, y cada commit de deuda baja el suyo (E-25).
  const template = fs.readFileSync(
    path.join(PLUGIN, 'templates', 'docs', 'TECH-DEBT.md'),
    'utf8',
  );
  // Las pruebas, el build y el E2E pasan o fallan: no cuentan hallazgos.
  const passFail = ['test', 'build', 'test:e2e'];
  for (const s of stacks()) {
    const pkg = JSON.parse(
      fs.readFileSync(path.join(s.dir, s.scripts), 'utf8'),
    );
    const counted = pkg.verify.filter((step) => !passFail.includes(step));
    for (const step of [...counted, 'lint:dead']) {
      assert.ok(
        template.includes(`\`npm run ${step}\``),
        `${s.stack}: sin contador para ${step}`,
      );
    }
  }
});

test('ningún conjunto es de dos stacks', () => {
  const seen = new Map();
  for (const s of stacks()) {
    for (const { conjunto } of s.conjuntos) {
      assert.ok(
        !seen.has(conjunto),
        `${conjunto}: ${seen.get(conjunto)} y ${s.stack}`,
      );
      seen.set(conjunto, s.stack);
    }
  }
});

test('cada CLAUDE.stack.md trae las secciones que pide la plantilla', () => {
  const template = fs.readFileSync(
    path.join(PLUGIN, 'templates', 'CLAUDE.md'),
    'utf8',
  );
  const holes = [...template.matchAll(/\{\{stack: ([^}]+)\}\}/g)].map(
    (m) => m[1],
  );
  assert.deepEqual(holes, ['Stack', 'Comandos', 'Estructura', 'Convenciones']);
  for (const s of stacks()) {
    const text = fs.readFileSync(path.join(s.dir, s.claude), 'utf8');
    for (const hole of holes) {
      assert.match(
        text,
        new RegExp(`^## ${hole}$`, 'm'),
        `${s.stack}: ${hole}`,
      );
    }
  }
});

test('detecta un proyecto Vue con Vuetify, TypeScript, Playwright y husky', () => {
  project(
    {
      scripts: {
        lint: 'eslint . --max-warnings 0',
        'lint:styles': 'stylelint "src/**/*.{vue,scss}"',
        typecheck: 'vue-tsc --noEmit',
        build: 'vue-tsc -b && vite build',
      },
      dependencies: { vue: '^3.5.0', vuetify: '^3.11.0' },
      devDependencies: {
        typescript: '~6.0.0',
        sass: '^1.90.0',
        vitest: '^5.1.0',
        '@playwright/test': '^1.66.0',
        husky: '^9.0.0',
      },
    },
    { 'eslint.config.js': '', 'stylelint.config.js': '', 'knip.json': '{}' },
  );
  const r = detect({ proyecto });
  assert.equal(r.stack, 'vue');
  assert.deepEqual(r.conjuntos, [
    'common',
    'ux',
    'bemit',
    'typescript',
    'playwright',
    'vue',
    'vuetify',
  ]);
  assert.deepEqual(r.stylelint, {
    vue: true,
    themeTriplets: true,
    vendorClasses: ['v-'],
    bemit: true,
  });
  assert.equal(r.paquete.lint, 'eslint');
  assert.deepEqual(r.paquete.copia, [
    { de: 'stacks/vue/eslint.config.js', a: 'eslint.config.js' },
  ]);
  assert.equal(r.paquete.scripts.test, 'vitest run');
  assert.equal(
    r.paquete.scripts['test:e2e'],
    'npm run build:e2e && playwright test',
  );
  assert.ok(r.paquete.scripts['build:e2e']);
  assert.equal(
    r.paquete.scripts.verify,
    'npm run format:check && npm run lint && npm run lint:styles && npm run typecheck && npm run test && npm run build && npm run test:e2e',
  );
  // El pre-commit va aparte de los scripts: entra en el último commit (E-25).
  assert.ok(!('prepare' in r.paquete.scripts), 'prepare fuera de scripts');
  assert.equal(r.paquete.preCommit.prepare, 'husky');
  assert.ok(r.paquete.preCommit['lint-staged']['*.vue']);
  // husky y lint-staged se instalan con el pre-commit y no antes: sin su
  // configuración, knip los da por dependencias sin uso.
  assert.deepEqual(r.paquete.preCommit.dependencias, ['husky', 'lint-staged']);
  assert.deepEqual(
    r.paquete.dependencias.filter((d) => /^(husky|lint-staged)$/.test(d)),
    [],
  );
  assert.ok(r.paquete.dependencias.includes('knip'));
  assert.deepEqual(r.permisos, {
    allow: [
      'Bash(npx eslint *)',
      'Bash(npx vue-tsc *)',
      'Bash(npx stylelint *)',
      'Bash(npx vitest run *)',
      'Bash(npm run format:check)',
      'Bash(npm run lint)',
      'Bash(npm run lint:styles)',
      'Bash(npm run typecheck)',
      'Bash(npm run test)',
      'Bash(npm run build)',
      'Bash(npm run test:e2e)',
      'Bash(npm run lint:dead)',
      'Bash(npm run verify)',
    ],
    deny: [
      'Bash(npx playwright codegen*)',
      'Bash(npx playwright show-report*)',
      'Bash(npm run format)',
    ],
  });
  assert.equal(r.proyecto.hooksDeGit, 'husky');
  assert.deepEqual(r.proyecto.lint, {
    eslint: 'eslint.config.js',
    oxlint: null,
    stylelint: 'stylelint.config.js',
    knip: 'knip.json',
  });
  assert.deepEqual(r.proyecto.scripts, {
    formato: [],
    lint: ['lint'],
    estilos: ['lint:styles'],
    tipos: ['typecheck'],
    pruebas: [],
    e2e: [],
    muerto: [],
  });
  // El lint ya falla con un aviso; el de estilos, no (E-39).
  assert.deepEqual(r.proyecto.opcionesQueFaltan, {
    'lint:styles': ['--max-warnings 0'],
  });
  assert.equal(r.avisos.length, 1);
  assert.match(r.avisos[0], /lint:styles no pasa --max-warnings 0 .*E-39/);
  assert.equal(r.proyecto.git, 'sin-repo');
});

test('scripts con otros nombres: verify y los permisos usan los del proyecto', () => {
  // Como la cafetería del piloto Vue: pruebas en `test:unit`, un `typecheck`
  // compuesto y un build del servidor que corre `tsc` y emite.
  project({
    scripts: {
      build: 'npm run build:server && npm run build:client',
      'build:server': 'tsc',
      'build:client': 'vite build --config frontend/vite.config.ts',
      'build:e2e': 'vite build --config frontend/vite.config.ts --mode e2e',
      typecheck: 'tsc --noEmit && vue-tsc --noEmit -p frontend/tsconfig.json',
      'test:unit': 'vitest run --config frontend/vitest.config.ts',
      'test:unit:watch': 'vitest --config frontend/vitest.config.ts',
      'test:e2e': 'npm run build:e2e && playwright test',
      lint: 'eslint . --max-warnings 0',
      'lint:fix': 'eslint . --fix',
      'lint:styles': 'stylelint "frontend/src/**/*.{vue,scss}"',
      'prettier:fix': 'prettier --write .',
      'prettier:check': 'prettier --check .',
    },
    dependencies: { vue: '^3.5.0' },
    devDependencies: {
      typescript: '~6.0.0',
      vitest: '^5.1.0',
      '@playwright/test': '^1.66.0',
    },
  });
  const r = detect({ proyecto });
  // `adopt` corre estos en el paso 2: sólo comprueban, ninguno reescribe.
  assert.deepEqual(r.proyecto.scripts, {
    formato: ['prettier:check'],
    lint: ['lint'],
    estilos: ['lint:styles'],
    tipos: ['typecheck'],
    pruebas: ['test:unit'],
    e2e: ['test:e2e'],
    muerto: [],
  });
  assert.deepEqual(r.proyecto.formatea, ['prettier:fix']);
  // Ni `test`, ni `format`, ni `format:check` repetidos con otro nombre.
  for (const script of ['test', 'format', 'format:check', 'test:e2e']) {
    assert.ok(!(script in r.paquete.scripts), script);
  }
  assert.equal(
    r.paquete.scripts.verify,
    'npm run prettier:check && npm run lint && npm run lint:styles && npm run typecheck && npm run test:unit && npm run build && npm run test:e2e',
  );
  const npmRun = (list) => list.filter((p) => p.startsWith('Bash(npm run '));
  assert.deepEqual(npmRun(r.permisos.allow), [
    'Bash(npm run prettier:check)',
    'Bash(npm run lint)',
    'Bash(npm run lint:styles)',
    'Bash(npm run typecheck)',
    'Bash(npm run test:unit)',
    'Bash(npm run build)',
    'Bash(npm run test:e2e)',
    'Bash(npm run lint:dead)',
    'Bash(npm run verify)',
  ]);
  assert.deepEqual(npmRun(r.permisos.deny), ['Bash(npm run prettier:fix)']);
});

test('un typecheck con --build sigue siendo el script de tipos', () => {
  project({
    scripts: { 'type-check': 'vue-tsc --build --force', build: 'vite build' },
    dependencies: { vue: '^3.5.0' },
    devDependencies: { typescript: '~6.0.0' },
  });
  const r = detect({ proyecto });
  assert.deepEqual(r.proyecto.scripts.tipos, ['type-check']);
  assert.ok(!('typecheck' in r.paquete.scripts), 'typecheck repetido');
  assert.match(r.paquete.scripts.verify, /npm run type-check && /);
});

test('la plantilla de settings.json no nombra scripts: salen de detect.mjs', () => {
  const { permissions } = JSON.parse(
    fs.readFileSync(path.join(PLUGIN, 'templates', 'settings.json'), 'utf8'),
  );
  for (const list of ['allow', 'ask', 'deny']) {
    assert.deepEqual(
      permissions[list].filter((p) => p.includes('npm run')),
      [],
      list,
    );
  }
});

test('el orden de imports se instala aparte, con el formateo (E-29)', async () => {
  project({ dependencies: { vue: '^3.5.0' } });
  const { paquete } = detect({ proyecto });
  const preset = (
    await import(
      pathToFileURL(path.join(PLUGIN, 'presets', 'prettier.imports.js'))
    )
  ).default;
  assert.deepEqual(paquete.formateo.dependencias, preset.plugins);
  for (const dep of preset.plugins) {
    assert.ok(!paquete.dependencias.includes(dep), `${dep} con lo demás`);
  }
});

test('cada grupo que detect.mjs aparta tiene su commit en adopt, después de la deuda', () => {
  project({ dependencies: { vue: '^3.5.0' } });
  const { paquete } = detect({ proyecto });
  const groups = Object.entries(paquete)
    .filter(([, v]) => Array.isArray(v?.dependencias))
    .map(([name]) => name)
    .sort();
  assert.deepEqual(groups, ['formateo', 'preCommit']);
  const adopt = fs.readFileSync(
    path.join(PLUGIN, 'skills', 'adopt', 'SKILL.md'),
    'utf8',
  );
  const commits = adopt.slice(
    adopt.indexOf('## Commits'),
    adopt.indexOf('## Reporte'),
  );
  const items = commits.split(/\n(?=\d+\. \*\*)/).slice(1);
  const titles = items.map((item) => item.match(/^\d+\. \*\*(.+?):?\*\*/)[1]);
  // E-25 y E-29: nada de lo que reformatea ni del pre-commit antes de la deuda.
  assert.deepEqual(titles, [
    'La adopción',
    'La deuda',
    'Las citas',
    'El orden de imports',
    'El formateo',
    'El pre-commit nuevo',
  ]);
  const debt = titles.indexOf('La deuda');
  for (const group of groups) {
    const at = items.findIndex((item) => item.includes(`paquete.${group}`));
    assert.ok(at > debt, `paquete.${group}: sin commit después de la deuda`);
  }
});

test('Vue sin Vuetify ni Sass no trae sus conjuntos, tripletes ni clases', () => {
  project({ dependencies: { vue: '^3.5.0' } });
  const r = detect({ proyecto });
  assert.deepEqual(r.conjuntos, ['common', 'ux', 'vue']);
  assert.deepEqual(r.stylelint, {
    vue: true,
    themeTriplets: false,
    vendorClasses: [],
    bemit: false,
  });
});

test('detecta un proyecto React con oxlint, lefthook y scripts con otros nombres', () => {
  project(
    {
      scripts: {
        lint: 'npm run lint:js && npm run lint:css',
        'lint:js': 'oxlint --type-aware --deny-warnings',
        'lint:css': 'stylelint "src/**/*.{css,scss}"',
        'lint:dead': 'knip --production',
        typecheck: 'tsc -b',
        build: 'tsc -b && vite build',
      },
      dependencies: {
        react: '^19.3.0',
        'react-aria-components': '^1.22.0',
        'react-hook-form': '^7.93.0',
      },
      devDependencies: {
        typescript: '~7.0.2',
        oxlint: '^1.95.0',
        'sass-embedded': '^1.90.0',
      },
    },
    {
      '.oxlintrc.json': '{}',
      'stylelint.config.mjs': '',
      'lefthook.yml': '',
      'src/orders/OrderForm.tsx': 'export const F = () => <form />;',
    },
  );
  const r = detect({ proyecto });
  assert.equal(r.stack, 'react');
  assert.deepEqual(r.conjuntos, [
    'common',
    'ux',
    'forms',
    'bemit',
    'typescript',
    'react',
    'react-forms',
    'react-aria',
  ]);
  assert.deepEqual(r.stylelint, {
    vue: false,
    themeTriplets: false,
    vendorClasses: [],
    bemit: true,
  });
  assert.equal(r.paquete.lint, 'oxlint');
  assert.equal(r.proyecto.hooksDeGit, 'lefthook');
  assert.deepEqual(r.proyecto.lint, {
    eslint: null,
    oxlint: '.oxlintrc.json',
    stylelint: 'stylelint.config.mjs',
    knip: null,
  });
  assert.deepEqual(r.proyecto.scripts, {
    formato: [],
    lint: ['lint:js'],
    estilos: ['lint:css'],
    tipos: ['typecheck'],
    pruebas: [],
    e2e: [],
    muerto: ['lint:dead'],
  });
  // `lint:css` ya hace lo de `lint:styles`: no se repite con otro nombre.
  assert.ok(!('lint:styles' in r.paquete.scripts));
  assert.match(r.paquete.scripts.verify, /npm run lint && npm run lint:css &&/);
  // `lint` sólo llama a otros: no le falta nada. `lint:js` lleva las dos.
  assert.deepEqual(r.proyecto.opcionesQueFaltan, {
    'lint:css': ['--max-warnings 0'],
  });
});

// E-39: un script que ya existe corre su linter con las opciones del hook de
// cierre, o `verify` y el CI dejan pasar lo que el hook bloquea.
test('el lint que trae create-vite sale con las opciones que le faltan', () => {
  // La plantilla react-ts de create-vite 9.4.2.
  project(
    {
      scripts: {
        dev: 'vite',
        build: 'tsc -b && vite build',
        lint: 'oxlint',
        preview: 'vite preview',
      },
      dependencies: { react: '^19.3.1', 'react-dom': '^19.3.1' },
      devDependencies: {
        oxlint: '^1.98.0',
        typescript: '~7.1.2',
        vite: '^8.4.5',
      },
    },
    { '.oxlintrc.json': '{ "plugins": ["react", "typescript", "oxc"] }' },
  );
  const r = detect({ proyecto });
  // oxlint-tsgolint lo instala la adopción: también hace falta --type-aware.
  assert.deepEqual(r.proyecto.opcionesQueFaltan, {
    lint: ['--type-aware', '--deny-warnings'],
  });
  assert.ok(
    r.avisos.some((a) =>
      /^El script lint no pasa --type-aware ni --deny-warnings .*E-39/.test(a),
    ),
  );
  // No se propone otro `lint`: las opciones van al del proyecto.
  assert.ok(!('lint' in r.paquete.scripts));
  assert.match(r.paquete.scripts.verify, /npm run lint &&/);
});

test('las opciones valen con =0, en la configuración de oxlint y por tramos', () => {
  project(
    {
      scripts: {
        lint: 'oxlint --max-warnings=0',
        'lint:styles': 'stylelint "src/**/*.scss" --mw 0',
        'lint:all': 'eslint . --max-warnings 0 && stylelint "**/*.css"',
      },
      dependencies: { react: '^19.3.0' },
    },
    { '.oxlintrc.json': '{ "options": { "typeAware": true } }' },
  );
  const r = detect({ proyecto });
  // `lint:all` corre los dos linters: sólo al de estilos le falta.
  assert.deepEqual(r.proyecto.opcionesQueFaltan, {
    'lint:all': ['--max-warnings 0'],
  });
  assert.equal(r.avisos.filter((a) => /E-39/.test(a)).length, 1);
});

test('sin oxlint-tsgolint, oxlint no pide --type-aware', () => {
  // Sin stack, la adopción no instala oxlint-tsgolint.
  project({
    scripts: { lint: 'oxlint' },
    devDependencies: { oxlint: '^1.98.0' },
  });
  assert.deepEqual(detect({ proyecto }).proyecto.opcionesQueFaltan, {
    lint: ['--deny-warnings'],
  });
});

// Las opciones de detect.mjs se mantienen a mano (E-39): los scripts que
// propone cada stack no pueden quedarse cortos con ellas.
test('a los scripts de lint de cada stack no les falta ninguna opción', () => {
  for (const stack of stacks()) {
    proyecto = fs.mkdtempSync(path.join(TMP, `${stack.stack}-`));
    const pkg = JSON.parse(
      fs.readFileSync(path.join(stack.dir, stack.scripts), 'utf8'),
    );
    const scripts = Object.fromEntries(
      Object.entries(pkg.scripts).filter(([name]) => /^lint/.test(name)),
    );
    const deps = pkg.devDependencies.map((d) => d.match(/^@?[^@\s]+/)[0]);
    project({
      scripts,
      dependencies: { [stack.detecta[0]]: '*' },
      devDependencies: Object.fromEntries(deps.map((d) => [d, '*'])),
    });
    const r = detect({ proyecto });
    assert.equal(r.stack, stack.stack);
    assert.ok(Object.keys(scripts).length >= 2, stack.stack);
    assert.deepEqual(r.proyecto.opcionesQueFaltan, {}, stack.stack);
    assert.equal(r.proyecto.linterAjeno, null, stack.stack);
  }
});

// E-41: un lint que no corre el linter del stack sale con el comando del stack
// y, de ESLint a oxlint, con el puente en la versión de oxlint del paquete.
test('un proyecto React que lintea con ESLint sale con su linter ajeno y el puente', () => {
  project(
    {
      scripts: { lint: 'eslint .', build: 'tsc -b && vite build' },
      dependencies: { react: '^19.3.1' },
      devDependencies: { eslint: '^9.39.0', typescript: '~7.1.2' },
    },
    { 'eslint.config.js': '' },
  );
  const r = detect({ proyecto });
  const oxlint = r.paquete.dependencias.find((d) => d.startsWith('oxlint@'));
  assert.deepEqual(r.proyecto.linterAjeno, {
    linter: 'eslint',
    scripts: ['lint'],
    comando: 'oxlint --type-aware --deny-warnings',
    puente: `eslint-plugin-oxlint@${oxlint.slice('oxlint@'.length)}`,
  });
  assert.ok(
    r.avisos.some((a) =>
      /corre eslint y el stack lintea con oxlint: propón pasar a oxlint .*E-41/.test(
        a,
      ),
    ),
  );
});

test('sin script de lint, la configuración de otro linter también es linter ajeno', () => {
  project(
    {
      scripts: { build: 'tsc -b && vite build' },
      dependencies: { react: '^19.3.1' },
      devDependencies: { eslint: '^9.39.0' },
    },
    { 'eslint.config.js': '' },
  );
  const r = detect({ proyecto });
  assert.equal(r.proyecto.linterAjeno.linter, 'eslint');
  assert.deepEqual(r.proyecto.linterAjeno.scripts, []);
  assert.match(r.proyecto.linterAjeno.puente, /^eslint-plugin-oxlint@/);
  assert.ok(
    r.avisos.some((a) =>
      /no tiene script de lint, pero sí eslint\.config\.js .*propón pasar a oxlint .*E-41/.test(
        a,
      ),
    ),
  );
});

test('de oxlint a ESLint no hay puente, y lo avisa sin camino medido', () => {
  project({
    scripts: { lint: 'oxlint --deny-warnings' },
    dependencies: { vue: '^3.5.0' },
    devDependencies: { oxlint: '1.98.0' },
  });
  const r = detect({ proyecto });
  assert.equal(r.proyecto.linterAjeno.linter, 'oxlint');
  assert.equal(r.proyecto.linterAjeno.puente, null);
  assert.equal(r.proyecto.linterAjeno.comando, 'eslint . --max-warnings 0');
  assert.ok(r.avisos.some((a) => /no tiene camino medido.*E-41/.test(a)));
});

test('si algún script de lint corre el linter del stack, no hay linter ajeno', () => {
  project({
    scripts: {
      lint: 'npm run lint:es && npm run lint:ox',
      'lint:es': 'eslint . --max-warnings 0',
      'lint:ox': 'oxlint --type-aware --deny-warnings',
    },
    dependencies: { react: '^19.3.1' },
  });
  assert.equal(detect({ proyecto }).proyecto.linterAjeno, null);
});

// E-40: un repo sin commits empieza con el commit de lo que dejó el generador.
test('dice si no hay repo, si el repo no tiene commits o si los tiene', () => {
  project({ dependencies: { react: '^19.3.0' } });
  const git = (...args) => {
    const r = spawnSync(
      'git',
      [
        '-c',
        'user.name=prueba',
        '-c',
        'user.email=prueba@example.com',
        '-c',
        'commit.gpgsign=false',
        ...args,
      ],
      { cwd: proyecto, encoding: 'utf8' },
    );
    assert.equal(r.status, 0, r.stderr);
  };
  const sinCommits = (r) =>
    r.avisos.some((a) => /no tiene commits.*E-40/.test(a));
  let r = detect({ proyecto });
  assert.equal(r.proyecto.git, 'sin-repo');
  assert.ok(!sinCommits(r));
  git('init', '-q');
  r = detect({ proyecto });
  assert.equal(r.proyecto.git, 'sin-commits');
  assert.ok(sinCommits(r), 'avisa');
  git('commit', '-q', '--no-verify', '--allow-empty', '-m', 'base');
  r = detect({ proyecto });
  assert.equal(r.proyecto.git, 'con-commits');
  assert.ok(!sinCommits(r));
});

// E-43: cómo se integra en la rama, por su historia de primer padre, y qué SHA
// de .git-blame-ignore-revs no están en ella (git blame no avisa).
test('dice cómo se integra en la rama y qué SHA ignorados no están en ella', () => {
  project({ dependencies: { react: '^19.3.0' } });
  const git = (...args) => {
    const r = spawnSync(
      'git',
      [
        '-c',
        'user.name=prueba',
        '-c',
        'user.email=prueba@example.com',
        '-c',
        'commit.gpgsign=false',
        ...args,
      ],
      { cwd: proyecto, encoding: 'utf8' },
    );
    assert.equal(r.status, 0, r.stderr);
    return r.stdout.trim();
  };
  const commit = (message) =>
    git('commit', '-q', '--no-verify', '--allow-empty', '-m', message);
  const aviso = (r, re) => r.avisos.some((a) => re.test(a) && /E-43/.test(a));
  git('init', '-q', '-b', 'main');
  commit('feat: base');
  const base = git('rev-parse', 'HEAD');
  for (const n of [1, 2, 3]) commit(`feat: cambio ${n} (#${n})`);

  // Sin upstream, la rama es HEAD; 3 de 4 son PR aplastados.
  let r = detect({ proyecto });
  assert.deepEqual(r.proyecto.integracion, {
    rama: 'HEAD',
    commits: 4,
    merge: 0,
    squash: 3,
    directos: 1,
    metodo: 'squash',
  });
  assert.ok(aviso(r, /3 de los últimos 4 commits son PR aplastados/));
  assert.equal(r.proyecto.ignoreRevs, null);

  // Con merges, ningún método pasa de la mitad hasta el quinto.
  const merge = (n) => {
    git('switch', '-q', '-c', `rama-${n}`);
    commit(`feat: rama ${n}`);
    git('switch', '-q', 'main');
    git(
      'merge',
      '-q',
      '--no-ff',
      '--no-verify',
      '-m',
      `merge: rama ${n}`,
      `rama-${n}`,
    );
  };
  for (const n of [1, 2, 3, 4]) merge(n);
  r = detect({ proyecto, rama: 'main' });
  assert.equal(r.proyecto.integracion.rama, 'main');
  assert.equal(r.proyecto.integracion.merge, 4);
  assert.equal(r.proyecto.integracion.metodo, null);
  assert.ok(aviso(r, /No sé cómo se integra en main/));
  merge(5);
  r = detect({ proyecto });
  assert.equal(r.proyecto.integracion.metodo, 'merge');
  assert.ok(!r.avisos.some((a) => /E-43/.test(a)));

  // Un SHA que no está en la rama, como el de una rama que se aplastó.
  const fuera = 'a'.repeat(40);
  fs.writeFileSync(
    path.join(proyecto, '.git-blame-ignore-revs'),
    `# Formato\n${base}\n\n${fuera}\n`,
  );
  r = detect({ proyecto });
  assert.deepEqual(r.proyecto.ignoreRevs, { shas: 2, fuera: [fuera] });
  assert.ok(aviso(r, /lleva 1 SHA que no están en HEAD/));

  // El de una rama corta sin integrar existe, pero no está en main; desde
  // la rama corta, sin --rama, no se ve.
  git('switch', '-q', '-c', 'formato');
  commit('style: formato');
  const corta = git('rev-parse', 'HEAD');
  fs.writeFileSync(
    path.join(proyecto, '.git-blame-ignore-revs'),
    `${base}\n${corta}\n`,
  );
  assert.deepEqual(detect({ proyecto }).proyecto.ignoreRevs.fuera, []);
  r = detect({ proyecto, rama: 'main' });
  assert.deepEqual(r.proyecto.ignoreRevs, { shas: 2, fuera: [corta] });
  git('switch', '-q', 'main');

  r = detect({ proyecto, rama: 'origin/no-existe' });
  assert.ok(aviso(r, /No encuentro la rama origin\/no-existe/));

  // En un clon, sin --rama, mira la que sigue la actual.
  const clon = path.join(TMP, 'clon-integracion');
  const c = spawnSync('git', ['clone', '-q', proyecto, clon], {
    encoding: 'utf8',
  });
  assert.equal(c.status, 0, c.stderr);
  fs.copyFileSync(
    path.join(proyecto, 'package.json'),
    path.join(clon, 'package.json'),
  );
  r = detect({ proyecto: clon });
  assert.equal(r.proyecto.integracion.rama, 'origin/main');
  assert.equal(r.proyecto.integracion.metodo, 'merge');
});

test('adopt sigue las claves de E-39, E-40 y E-41', () => {
  const adopt = fs
    .readFileSync(path.join(PLUGIN, 'skills', 'adopt', 'SKILL.md'), 'utf8')
    .replace(/\s+/g, ' ');
  const lint = adopt.slice(adopt.indexOf('8. **Lint.**'), adopt.indexOf('9. '));
  assert.match(lint, /`proyecto\.opcionesQueFaltan`/);
  assert.match(lint, /`proyecto\.linterAjeno`/);
  assert.match(lint, /eslint-coverage\.mjs/);
  // El linter se decide antes que sus opciones.
  assert.ok(
    lint.indexOf('`proyecto.linterAjeno`') <
      lint.indexOf('`proyecto.opcionesQueFaltan`'),
  );
  const commits = adopt.slice(
    adopt.indexOf('## Commits'),
    adopt.indexOf('## Reporte'),
  );
  assert.match(
    commits,
    /\*\*Si el repo no tiene commits\*\* \(lo ve el paso 1; si `detect\.mjs` corre antes, `proyecto\.git` es `sin-commits`/,
  );
});

// E-43: con squash o con rebase, el SHA que `git blame` ignora se lee de la
// rama de integración después de integrar, y el formateo va en su propio PR.
test('adopt, ship y la plantilla siguen E-43', () => {
  const flat = (...rel) =>
    fs.readFileSync(path.join(PLUGIN, ...rel), 'utf8').replace(/\s+/g, ' ');
  const adopt = flat('skills', 'adopt', 'SKILL.md');
  const paso2 = adopt.slice(
    adopt.indexOf('2. **Qué tiene el proyecto.**'),
    adopt.indexOf('3. **`.claude/standard.json`**'),
  );
  assert.match(paso2, /detect\.mjs" --rama origin\/<rama de integración>/);
  assert.match(paso2, /`proyecto\.integracion`/);
  const reescribe = adopt.slice(
    adopt.indexOf('**Si la integración reescribe los SHA**'),
    adopt.indexOf('**Si el repo no tiene commits**'),
  );
  assert.ok(reescribe.length > 0, 'adopt no tiene el camino de E-43');
  // El primer PR va antes que nada de la adopción; el SHA, en el segundo.
  assert.match(reescribe, /El primero, sólo el orden de imports y el formateo/);
  // Al volver, reconoce que el primero ya entró y no lo rehace.
  assert.match(
    reescribe,
    /pregunta si un PR de formato de esta adopción ya entró/,
  );
  assert.match(reescribe, /gh pr view <PR> --json mergeCommit/);
  assert.match(reescribe, /git merge-base --is-ancestor <SHA> origin\/<rama>/);
  // La comprobación mira la rama de integración, no la corta.
  assert.match(reescribe, /`detect\.mjs --rama origin\/<rama>` comprueba/);
  assert.match(reescribe, /`proyecto\.ignoreRevs\.fuera` vacío/);
  assert.ok(
    reescribe.indexOf('El primero') < reescribe.indexOf('El segundo PR'),
  );
  assert.match(
    flat('skills', 'ship', 'SKILL.md'),
    /Con squash, el título del PR/,
  );
  assert.match(
    flat('templates', 'CLAUDE.md'),
    /Si se integra por PR con squash o con rebase, ese commit va en su propio PR/,
  );
});

test('sin Playwright ni Vitest, ni sus scripts, ni sus pasos de verify, ni sus permisos', () => {
  project({
    scripts: { build: 'tsc -b && vite build' },
    dependencies: { react: '^19.3.0' },
  });
  const r = detect({ proyecto });
  for (const script of ['test', 'test:e2e', 'build:e2e']) {
    assert.ok(!(script in r.paquete.scripts), script);
  }
  assert.equal(
    r.paquete.scripts.verify,
    'npm run format:check && npm run lint && npm run lint:styles && npm run typecheck && npm run build',
  );
  // Stylelint lo instala la adopción (está en las dependencias del paquete).
  assert.deepEqual(r.permisos, {
    allow: [
      'Bash(npx oxlint*)',
      'Bash(npx tsc *)',
      'Bash(npx stylelint *)',
      'Bash(npm run format:check)',
      'Bash(npm run lint)',
      'Bash(npm run lint:styles)',
      'Bash(npm run typecheck)',
      'Bash(npm run build)',
      'Bash(npm run lint:dead)',
      'Bash(npm run verify)',
    ],
    deny: ['Bash(npm run format)'],
  });
});

test('un script test propio entra en verify aunque no sea Vitest', () => {
  project({
    scripts: { test: 'jest', build: 'vite build' },
    dependencies: { react: '^19.3.0' },
  });
  const r = detect({ proyecto });
  assert.ok(!('test' in r.paquete.scripts), 'no se propone el de Vitest');
  assert.match(r.paquete.scripts.verify, /npm run test && npm run build$/);
});

test('con lefthook, ni husky, ni lint-staged, ni prepare', () => {
  project({ dependencies: { react: '^19.3.0' } }, { 'lefthook.yml': '' });
  const r = detect({ proyecto });
  assert.ok(!('prepare' in r.paquete.scripts));
  assert.equal(r.paquete.preCommit, null);
  assert.deepEqual(
    r.paquete.dependencias.filter((d) => /^(husky|lint-staged)$/.test(d)),
    [],
  );
});

// E-35: el orden alternativo de «Commits» se decide con la clave de detect.mjs.
test('adopt adelanta el formateo con la clave que da detect.mjs', () => {
  project({ dependencies: { vue: '^3.5.0' } });
  assert.ok('preCommitFormatea' in detect({ proyecto }).proyecto);
  const adopt = fs
    .readFileSync(path.join(PLUGIN, 'skills', 'adopt', 'SKILL.md'), 'utf8')
    .replace(/\s+/g, ' ');
  const commits = adopt.slice(
    adopt.indexOf('## Commits'),
    adopt.indexOf('## Reporte'),
  );
  const at = commits.indexOf('**Si el pre-commit del proyecto ya formatea**');
  assert.ok(at >= 0, 'adopt no tiene el orden alternativo');
  const variant = commits.slice(at);
  assert.match(variant, /`proyecto\.preCommitFormatea`/);
  assert.match(variant, /los commits 4 y 5 y el del SHA van primero/);
  // Los números señalan el orden de imports y el formateo.
  assert.match(commits, / 4\. \*\*El orden de imports:\*\*/);
  assert.match(commits, / 5\. \*\*El formateo\*\*/);
});

// E-35: con un pre-commit propio que formatea, `adopt` formatea antes de la
// adopción. Se lee del texto de cada fuente; un lint-staged en JS que no lo
// escribe tal cual queda en null, y avisa.
test('detecta si el pre-commit del proyecto ya formatea', () => {
  const husky = { devDependencies: { husky: '^9.1.0' } };
  const lintStaged = { '.husky/pre-commit': 'npx lint-staged\n' };
  const cases = [
    {
      name: 'sin gestor de hooks de git',
      manifest: { 'lint-staged': { '*': 'prettier --write' } },
      expected: false,
    },
    {
      name: 'lint-staged en package.json',
      manifest: {
        ...husky,
        'lint-staged': {
          '*.ts': ['eslint --fix', 'prettier --write --ignore-unknown'],
        },
      },
      files: lintStaged,
      expected: true,
    },
    {
      name: 'lint-staged sin Prettier',
      manifest: { ...husky, 'lint-staged': { '*.ts': 'eslint --fix' } },
      files: lintStaged,
      expected: false,
    },
    {
      name: 'lint-staged que sólo comprueba',
      manifest: { ...husky, 'lint-staged': { '*': 'prettier --check' } },
      files: lintStaged,
      expected: false,
    },
    {
      name: 'lint-staged en YAML, con -w',
      manifest: husky,
      files: {
        ...lintStaged,
        '.lintstagedrc.yml': "'*.ts':\n  - prettier -w\n",
      },
      expected: true,
    },
    {
      name: 'el hook corre el script que formatea',
      manifest: { ...husky, scripts: { format: 'prettier --write .' } },
      files: { '.husky/pre-commit': 'npm run format\n' },
      expected: true,
    },
    {
      name: 'el hook corre otro script con el mismo prefijo',
      manifest: {
        ...husky,
        scripts: {
          format: 'prettier --write .',
          'format:check': 'prettier --check .',
        },
      },
      files: { '.husky/pre-commit': 'npm run format:check\n' },
      expected: false,
    },
    {
      name: 'lefthook',
      manifest: {},
      files: {
        'lefthook.yml':
          'pre-commit:\n  commands:\n    format:\n      run: npx prettier --write {staged_files}\n',
      },
      expected: true,
    },
    {
      name: 'el hook corre un script que corre lint-staged',
      manifest: {
        ...husky,
        scripts: { precommit: 'lint-staged' },
        'lint-staged': { '*': 'prettier --write' },
      },
      files: { '.husky/pre-commit': 'npm run precommit\n' },
      expected: true,
    },
    {
      name: 'husky 4, en package.json',
      manifest: {
        devDependencies: { husky: '^4.3.0' },
        husky: { hooks: { 'pre-commit': 'lint-staged' } },
        'lint-staged': { '*.js': 'prettier --write' },
      },
      expected: true,
    },
    {
      name: 'lefthook en JSON',
      manifest: {},
      files: {
        'lefthook.json':
          '{"pre-commit":{"commands":{"f":{"run":"npx prettier --write {staged_files}"}}}}\n',
      },
      expected: true,
    },
    {
      name: 'lefthook sin una configuración que se encuentre',
      manifest: { devDependencies: { lefthook: '^1.11.0' } },
      expected: null,
    },
    {
      name: 'lint-staged en JS que lo escribe',
      manifest: husky,
      files: {
        ...lintStaged,
        'lint-staged.config.js':
          "export default { '*.ts': 'prettier --write' }\n",
      },
      expected: true,
    },
    {
      name: 'lint-staged en JS que no lo escribe',
      manifest: husky,
      files: {
        ...lintStaged,
        '.lintstagedrc.mjs':
          "const tool = 'prettier'\nexport default { '*.ts': (f) => `${tool} --write ${f}` }\n",
      },
      expected: null,
    },
  ];
  for (const { name, manifest, files = {}, expected } of cases) {
    proyecto = fs.mkdtempSync(path.join(TMP, 'case-'));
    project(manifest, files);
    const r = detect({ proyecto });
    assert.equal(r.proyecto.preCommitFormatea, expected, name);
    assert.equal(
      r.avisos.some((a) => a.includes('E-35')),
      expected === null,
      `${name}: aviso`,
    );
  }
});

test('React sin React Hook Form ni React Aria no trae sus conjuntos', () => {
  project({ dependencies: { react: '^19.3.0' } });
  assert.deepEqual(detect({ proyecto }).conjuntos, ['common', 'ux', 'react']);
});

test('React Hook Form en devDependencies también trae su conjunto, si se usa', () => {
  const manifest = {
    dependencies: { react: '^19.3.0' },
    devDependencies: { 'react-hook-form': '^7.93.0' },
  };
  project(manifest, { 'src/useOrder.ts': 'export const f = useForm({});' });
  assert.deepEqual(detect({ proyecto }).conjuntos, [
    'common',
    'ux',
    'forms',
    'react',
    'react-forms',
  ]);
});

// E-47: las rules de formularios y de datos llegan a quien los tiene.
const usaCon = (files, dependencies = {}) => {
  proyecto = fs.mkdtempSync(path.join(TMP, 'uso-'));
  project({ dependencies: { react: '^19.3.0', ...dependencies } }, files);
  return detect({ proyecto });
};

test('una librería instalada y sin uso no trae sus rules, y se avisa', () => {
  const r = usaCon(
    { 'src/App.tsx': 'export const App = () => <p>Hola</p>;' },
    { 'react-hook-form': '^7.93.0', '@tanstack/react-query': '^5.0.0' },
  );
  assert.deepEqual(r.conjuntos, ['common', 'ux', 'react']);
  for (const lib of ['react-hook-form', '@tanstack/react-query']) {
    assert.ok(
      r.avisos.some((a) => a.startsWith(`${lib}: instalado`) && /E-47/.test(a)),
      lib,
    );
  }
});

test('reconoce un formulario, y no lo que se le parece', () => {
  for (const code of [
    '<form onSubmit={send}>',
    '<input type="search" />',
    '<v-text-field v-model="name" />',
    'const f = useForm<Values>({});',
  ]) {
    const r = usaCon({ 'src/A.tsx': code });
    assert.equal(r.proyecto.usa.formularios, true, code);
    assert.deepEqual(r.proyecto.evidencia.formularios, ['src/A.tsx']);
    assert.ok(r.conjuntos.includes('forms'), code);
  }
  for (const [file, code] of [
    ['src/Theme.tsx', '<input className="c-x" type="radio" />'],
    ['src/types.ts', 'const [f] = useState<form>();'],
    ['src/note.ts', '// valida un <input type="number">\n/* <form> */'],
    ['src/A.test.tsx', 'render(<form />)'],
    ['dist/a.js', '"<form>"'],
  ]) {
    assert.equal(
      usaCon({ [file]: code }).proyecto.usa.formularios,
      false,
      `${file}: ${code}`,
    );
  }
});

test('reconoce si pide datos y si tiene backend; si no lo sabe, pregunta', () => {
  const pide = { 'src/api.ts': "export const a = () => fetch('/a');" };
  const pregunta = (r) =>
    r.avisos.some((a) => /no veo un backend.*pregunta.*E-47/.test(a));

  let r = usaCon({ 'src/a.ts': 'const x = query.refetch();' });
  assert.equal(r.proyecto.usa.datos, false);
  assert.equal(r.proyecto.usa.backend, false);
  assert.ok(!r.conjuntos.includes('react-data'));
  assert.ok(!pregunta(r));

  r = usaCon(pide);
  assert.equal(r.proyecto.usa.datos, true);
  assert.equal(r.proyecto.usa.backend, null);
  assert.ok(r.conjuntos.includes('react-data'));
  assert.ok(pregunta(r));

  r = usaCon({ ...pide, 'backend/pyproject.toml': '' });
  assert.equal(r.proyecto.usa.backend, true);
  assert.deepEqual(r.proyecto.evidencia.backend, ['backend/pyproject.toml']);
  assert.ok(!pregunta(r));

  assert.equal(usaCon(pide, { express: '^5' }).proyecto.usa.backend, true);
  // Una carpeta `api` del front, sin manifiesto, no es un backend.
  r = usaCon({ ...pide, 'api/client.ts': '' });
  assert.equal(r.proyecto.usa.backend, null);
});

test('cada bloque {{si}} de AGENTS.md es una clave de usa, y adopt lo resuelve', () => {
  const read = (...p) => fs.readFileSync(path.join(PLUGIN, ...p), 'utf8');
  const template = read('templates', 'AGENTS.md');
  const keys = [...template.matchAll(/\{\{si (\w+)\}\}/g)].map((m) => m[1]);
  const { usa } = usaCon({}).proyecto;
  assert.ok(keys.length > 0);
  for (const key of keys) assert.ok(key in usa, key);
  assert.equal(template.match(/\{\{fin\}\}/g).length, keys.length);

  // Un front sin datos ni backend, en macOS o Linux: nada de eso queda.
  const clean = template.replace(/\{\{si \w+\}\}[\s\S]*?\{\{fin\}\}\n/g, '');
  assert.doesNotMatch(clean, /autocrlf|CRLF|backend|petición|`types\/`/);
  const adopt = read('skills', 'adopt', 'SKILL.md').replace(/\s+/g, ' ');
  assert.match(adopt, /un bloque `\{\{si <clave>\}\} … \{\{fin\}\}`/);
});

test('sin stack, o con dos, lo avisa y se queda en el núcleo', () => {
  project({ dependencies: { svelte: '^5.0.0' } });
  let r = detect({ proyecto });
  assert.equal(r.stack, null);
  assert.equal(r.paquete, null);
  assert.deepEqual(r.conjuntos, ['common', 'ux']);
  assert.deepEqual(r.stylelint, {
    vue: false,
    themeTriplets: false,
    vendorClasses: [],
    bemit: false,
  });
  assert.deepEqual(r.permisos, { allow: [], deny: [] }, 'sin Stylelint');
  assert.match(r.avisos.join(), /Ningún stack/);

  project({ dependencies: { vue: '^3.5.0', react: '^19.3.0' } });
  r = detect({ proyecto });
  assert.equal(r.stack, null);
  assert.match(r.avisos.join(), /más de un stack \(react, vue\)/);
});

test('la CLI imprime JSON y falla sin package.json', () => {
  const run = () =>
    spawnSync(process.execPath, [SCRIPT, '--proyecto', proyecto], {
      encoding: 'utf8',
    });
  assert.throws(() => detect({ proyecto }), DetectError);
  assert.equal(run().status, 1);
  project({ dependencies: { react: '^19.3.0' } });
  const r = run();
  assert.equal(r.status, 0);
  assert.equal(JSON.parse(r.stdout).stack, 'react');
});
