// Los paquetes por stack (stacks/<stack>/stack.json) y el detector que usa
// `adopt`: cada paquete apunta a conjuntos y archivos que existen, y el
// detector lee bien proyectos de cada stack.
import { test, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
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
      'Bash(npm run test:e2e)',
    ],
    deny: [
      'Bash(npx playwright codegen*)',
      'Bash(npx playwright show-report*)',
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
    lint: ['lint'],
    estilos: ['lint:styles'],
    tipos: ['typecheck'],
    muerto: [],
  });
  assert.deepEqual(r.avisos, []);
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
    },
  );
  const r = detect({ proyecto });
  assert.equal(r.stack, 'react');
  assert.deepEqual(r.conjuntos, [
    'common',
    'ux',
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
    lint: ['lint:js'],
    estilos: ['lint:css'],
    tipos: ['typecheck'],
    muerto: ['lint:dead'],
  });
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
    allow: ['Bash(npx oxlint*)', 'Bash(npx tsc *)', 'Bash(npx stylelint *)'],
    deny: [],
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

test('React sin React Hook Form ni React Aria no trae sus conjuntos', () => {
  project({ dependencies: { react: '^19.3.0' } });
  assert.deepEqual(detect({ proyecto }).conjuntos, ['common', 'ux', 'react']);
});

test('React Hook Form en devDependencies también trae su conjunto', () => {
  project({
    dependencies: { react: '^19.3.0' },
    devDependencies: { 'react-hook-form': '^7.93.0' },
  });
  assert.deepEqual(detect({ proyecto }).conjuntos, [
    'common',
    'ux',
    'react',
    'react-forms',
  ]);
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
