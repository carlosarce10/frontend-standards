// La forma del plugin: rules con paths, versiones alineadas, skills válidas y
// nada que pertenezca a un trabajo o a un cliente.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PLUGIN = path.join(ROOT, 'plugins', 'frontend-standards');
const BASE = path.join(PLUGIN, 'rules', 'base');
const read = (...p) => fs.readFileSync(path.join(...p), 'utf8');
const json = (...p) => JSON.parse(read(...p));

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    if (e.name === 'node_modules' || e.name === '.git' || e.name === '.tmp')
      return [];
    return e.isDirectory() ? walk(full) : [full];
  });
}

function frontmatter(text) {
  const match = text.match(/^---\n([\s\S]*?)\n---\n/);
  return match ? match[1] : null;
}

const conjuntos = () => Object.keys(json(BASE, 'standard.json').conjuntos);

test('cada conjunto de standard.json tiene su carpeta, y al revés', () => {
  const sets = conjuntos().sort();
  const dirs = fs
    .readdirSync(BASE, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
  assert.deepEqual(dirs, sets);
});

test('toda rule tiene paths, cabecera de su conjunto y 60 líneas o menos', () => {
  const seen = new Set();
  for (const set of conjuntos()) {
    for (const file of fs.readdirSync(path.join(BASE, set))) {
      const text = read(BASE, set, file);
      const fm = frontmatter(text);
      const name = `${set}/${file}`;
      // Las rules se copian planas a .claude/rules/: el nombre no se repite.
      assert.ok(
        !seen.has(file),
        `${name}: el nombre se repite en otro conjunto`,
      );
      seen.add(file);
      assert.ok(fm, `${name}: sin frontmatter`);
      assert.match(
        fm,
        new RegExp(
          `^# conjunto: ${set} · viene de frontend-standards \\(rules/base\\); se cambia allí, no aquí$`,
          'm',
        ),
        `${name}: sin cabecera del conjunto`,
      );
      const globs =
        fm
          .split('paths:')[1]
          ?.split('\n')
          .filter((l) => /^\s+- /.test(l)) ?? [];
      assert.ok(globs.length, `${name}: sin paths`);
      for (const g of globs)
        assert.match(g, /^\s+- '[^']+'$/, `${name}: glob mal escrito: ${g}`);
      assert.ok(text.split('\n').length <= 60, `${name}: más de 60 líneas`);
    }
  }
});

// Los `paths` de una rule, del frontmatter.
const pathsOf = (set, file) =>
  [...frontmatter(read(BASE, set, file)).matchAll(/^\s+- '([^']+)'$/gm)].map(
    (m) => m[1],
  );
const loads = (set, file, rel) =>
  pathsOf(set, file).some((glob) => path.matchesGlob(rel, glob));

test('las rules de pruebas unitarias no cargan en un E2E ni en otras pruebas', () => {
  // `path.matchesGlob` se acerca al matcher de Claude Code. En el piloto Vue,
  // `unit-tests.md` cargaba en el smoke de Playwright y en las pruebas del back.
  const cases = [
    {
      rule: ['vue', 'unit-tests.md'],
      loads: [
        'tests/unit/orders.spec.ts',
        'frontend/tests/unit/access.spec.ts',
        'src/modules/orders/utils/parse.spec.ts',
        'frontend/vitest.config.ts',
      ],
      skips: [
        'tests/e2e/smoke.spec.ts',
        'frontend/tests/e2e/smoke.spec.ts',
        'e2e/smoke.spec.ts',
        'tests/backend/payments.spec.ts',
      ],
    },
    {
      rule: ['react', 'react-tests.md'],
      loads: [
        'src/features/orders/OrderCard.test.tsx',
        'src/api/orders.spec.ts',
        'src/test/setup.ts',
      ],
      skips: ['e2e/smoke.spec.ts', 'tests/e2e/smoke.spec.ts'],
    },
  ];
  for (const { rule, loads: yes, skips } of cases) {
    for (const rel of yes) {
      assert.ok(loads(...rule, rel), `${rule[1]} no carga en ${rel}`);
    }
    for (const rel of skips) {
      assert.ok(!loads(...rule, rel), `${rule[1]} carga en ${rel}`);
    }
  }
});

// E-49: lo que es de una pantalla, de una tarjeta o de un formulario no carga
// en cada componente; en lo suyo, sí, con la forma de carpetas de cada stack.
test('las rules de ux acotadas cargan en lo suyo y no en cualquier componente', () => {
  const cases = [
    {
      rule: ['forms', 'forms.md'],
      loads: [
        'src/orders/OrderForm.tsx',
        'src/orders/OrdersPage.tsx',
        'src/ui/SearchField.tsx',
        'src/modules/orders/pages/Orders.vue',
        'src/lib/login-form.svelte',
      ],
      skips: ['src/ui/ProductCard.tsx', 'src/ui/SocialIcon.tsx'],
    },
    {
      rule: ['ux', 'pages.md'],
      loads: [
        'src/orders/OrdersPage.tsx',
        'src/app/AppShell.tsx',
        'src/modules/orders/pages/Orders.vue',
        'src/layouts/Main.vue',
        'src/shared/components/OrdersTable.vue',
      ],
      skips: ['src/ui/ProductCard.tsx', 'src/ui/SocialIcon.tsx'],
    },
    {
      rule: ['ux', 'cards.md'],
      loads: [
        'src/ui/ProductCard.tsx',
        'src/orders/OrdersPage.tsx',
        'src/modules/orders/components/OrderCard.vue',
      ],
      skips: ['src/ui/SocialIcon.tsx', 'src/orders/OrderForm.tsx'],
    },
    {
      rule: ['ux', 'motion.md'],
      loads: [
        'src/styles/components/_button.scss',
        'src/shared/components/Menu.vue',
        'src/ui/FadeTransition.tsx',
      ],
      skips: ['src/ui/ProductCard.tsx'],
    },
    {
      rule: ['react-data', 'react-data.md'],
      loads: [
        'src/api/orders.ts',
        'src/features/orders/ordersQuery.ts',
        'src/features/orders/useOrders.ts',
        'src/orders/OrdersPage.tsx',
      ],
      skips: ['src/ui/ProductCard.tsx', 'src/lib/dates.ts'],
    },
    // Lo que vale para cualquier componente sigue cargando en todos.
    ...['access', 'buttons', 'color', 'kit', 'states', 'type', 'voice'].map(
      (name) => ({
        rule: ['ux', `${name}.md`],
        loads: ['src/ui/SocialIcon.tsx', 'src/shared/components/Menu.vue'],
        skips: ['src/lib/dates.ts'],
      }),
    ),
  ];
  for (const { rule, loads: yes, skips } of cases) {
    for (const rel of yes) {
      assert.ok(loads(...rule, rel), `${rule[1]} no carga en ${rel}`);
    }
    for (const rel of skips) {
      assert.ok(!loads(...rule, rel), `${rule[1]} carga en ${rel}`);
    }
  }
});

const adoptSkill = () => read(PLUGIN, 'skills', 'adopt', 'SKILL.md');
// Una frase de una skill puede cortarse en varias líneas.
const oneLine = (text) => text.replace(/\s+/g, ' ');

test('las secciones de CLAUDE.md que lee ship están en la plantilla y adopt las conserva', () => {
  const ship = oneLine(read(PLUGIN, 'skills', 'ship', 'SKILL.md'));
  const named = ship.match(/La sección (\S+) y «([^»]+)» del `CLAUDE\.md`/);
  assert.ok(named, 'ship no dice qué secciones lee');
  const template = read(PLUGIN, 'templates', 'CLAUDE.md');
  const adopt = oneLine(adoptSkill());
  // El paso 5 de adopt: el mapa de un CLAUDE.md que ya existe.
  const step = adopt.slice(
    adopt.indexOf('5. **`CLAUDE.md`.**'),
    adopt.indexOf('6. **`AGENTS.md`**'),
  );
  for (const section of named.slice(1)) {
    assert.match(
      template,
      new RegExp(`^#{2,3} ${section}$`, 'm'),
      `la plantilla no tiene «${section}»`,
    );
    assert.match(
      step,
      new RegExp(`\\b${section}\\b`),
      `adopt no dice que «${section}» se queda`,
    );
  }
});

test('lo que adopt marca como git-ignored lo añade al .gitignore', () => {
  const adopt = adoptSkill();
  const tree = adopt.match(/```text\n([\s\S]*?)```/)[1];
  const dirs = [];
  const ignored = [];
  for (const line of tree.split('\n')) {
    const entry = line.match(/^(.*?)[├└]── (\S+)/);
    if (!entry) continue;
    const depth = entry[1].length / 4;
    dirs.length = depth;
    const rel = [...dirs, entry[2]].join('');
    if (entry[2].endsWith('/')) dirs[depth] = entry[2];
    if (line.includes('(git-ignored)')) ignored.push(rel);
  }
  assert.deepEqual(ignored, ['CLAUDE.local.md', '.claude/settings.local.json']);
  const instruction = oneLine(adopt).match(/Añade (.*?) al `\.gitignore`/)?.[1];
  assert.ok(instruction, 'adopt no dice qué añade al .gitignore');
  for (const rel of ignored) {
    assert.ok(instruction.includes(`\`${rel}\``), `falta ${rel}`);
  }
});

test('la versión es la misma en todos los manifiestos y tiene su entrada en el changelog', () => {
  const { version } = json(PLUGIN, '.claude-plugin', 'plugin.json');
  assert.equal(json(BASE, 'standard.json').version, version, 'standard.json');
  assert.equal(json(ROOT, 'package.json').version, version, 'package.json');
  const lock = json(ROOT, 'package-lock.json');
  assert.equal(lock.version, version, 'package-lock.json');
  assert.equal(lock.packages[''].version, version, 'package-lock.json, raíz');
  // Una versión que llega a los proyectos lleva su entrada con fecha.
  const entry = new RegExp(
    `^## \\d{4}-\\d{2}-\\d{2} · ${version.replaceAll('.', '\\.')} · \\S`,
    'm',
  );
  assert.match(read(ROOT, 'docs', 'CHANGELOG.md'), entry, 'sin su entrada');
});

// Los conjuntos y el número de rules se repiten en el README y en la
// descripción del plugin. Salen de rules/base: si cambian allí, cambian aquí.
const NUMBER_WORDS =
  'cero una dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince'.split(
    ' ',
  );

test('el README y plugin.json nombran los conjuntos de standard.json, ni más ni menos', () => {
  const sets = conjuntos().sort();
  const rules = sets.flatMap((set) =>
    fs.readdirSync(path.join(BASE, set)).filter((f) => f.endsWith('.md')),
  );

  const row = read(ROOT, 'README.md')
    .split('\n')
    .find((line) => line.startsWith('| **Rules**'));
  const [, count, word, list] =
    row?.match(/\| (\d+) rules .* en (\S+) conjuntos: ([^|]*)\|/) ?? [];
  assert.ok(list, 'la fila Rules del README no se pudo leer');
  assert.equal(Number(count), rules.length, 'rules que cuenta el README');
  assert.equal(word, NUMBER_WORDS[sets.length], 'conjuntos que cuenta');
  assert.deepEqual(
    [...list.matchAll(/`([^`]+)`/g)].map((m) => m[1]).sort(),
    sets,
    'conjuntos que nombra el README',
  );

  const { description } = json(PLUGIN, '.claude-plugin', 'plugin.json');
  const [, named] = description.match(/por conjunto: ([^)]*)\)/) ?? [];
  assert.ok(named, 'la descripción de plugin.json no lista los conjuntos');
  assert.deepEqual(named.split(', ').sort(), sets, 'conjuntos de plugin.json');
});

// Una ruta de mi disco no le sirve a nadie más, y dice cómo está montado.
test('ningún archivo lleva una ruta absoluta de una máquina', () => {
  const machinePath = /(?:\/(?:Users|Volumes|home)\/|[A-Z]:\\Users\\)[\w.-]/;
  const files = walk(ROOT).filter((f) => !f.endsWith('package-lock.json'));
  for (const file of files) {
    assert.doesNotMatch(read(file), machinePath, path.relative(ROOT, file));
  }
});

const stackDir = path.join(PLUGIN, 'stacks');
const paquetes = () =>
  fs.readdirSync(stackDir).map((s) => json(stackDir, s, 'stack.json'));

// El vocabulario de cada stack, como regex de palabra entera.
function stackWords() {
  const escape = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return paquetes().flatMap((p) =>
    p.vocabulario.map((w) => ({
      stack: p.stack,
      word: w,
      re: new RegExp(`(?<![\\w-])${escape(w)}(?![\\w-])`),
    })),
  );
}

test('las rules del núcleo no nombran nada de un stack', () => {
  const deStack = new Set(
    paquetes().flatMap((p) => p.conjuntos.map((c) => c.conjunto)),
  );
  const words = stackWords();
  const found = [];
  for (const set of conjuntos().filter((c) => !deStack.has(c))) {
    for (const file of fs.readdirSync(path.join(BASE, set))) {
      // Sólo el cuerpo: los `paths` sí nombran extensiones de cada stack.
      const body = read(BASE, set, file).split(/^---$/m).slice(2).join('---');
      for (const { stack, word, re } of words) {
        if (re.test(body)) found.push(`${set}/${file}: «${word}» (${stack})`);
      }
    }
  }
  assert.deepEqual(found, []);
});

test('la plantilla de TESTING.md no nombra un stack fuera de sus huecos', () => {
  // Lo de un stack va entre {{…}}: lo llena test-strategy con lo del repo.
  const body = ['TESTING.md', 'TESTING-DIAGNOSIS.md']
    .map((file) => read(PLUGIN, 'templates', 'docs', file))
    .join('\n')
    .replace(/\{\{[\s\S]*?\}\}/g, '');
  const found = stackWords()
    .filter(({ re }) => re.test(body))
    .map(({ word, stack }) => `«${word}» (${stack})`);
  assert.deepEqual(found, []);
});

test('el índice de docs nombra cada registro de la plantilla', () => {
  const dir = path.join(PLUGIN, 'templates', 'docs');
  const index = read(dir, 'README.md');
  for (const file of fs.readdirSync(dir).filter((f) => f !== 'README.md')) {
    assert.ok(index.includes(`](${file})`), `docs/README.md sin ${file}`);
  }
});

test('el registro de decisiones lo nombra el CLAUDE.md del proyecto (E-44)', () => {
  // Sólo nombran el archivo la rule que da el valor por defecto, adopt, que
  // decide si se crea, y las plantillas que lo crean o lo indexan.
  const nombran = new Set([
    'rules/base/common/docs.md',
    'skills/adopt/SKILL.md',
    'templates/CLAUDE.md',
    'templates/docs/README.md',
  ]);
  for (const file of walk(PLUGIN).filter((f) => f.endsWith('.md'))) {
    const rel = path.relative(PLUGIN, file).split(path.sep).join('/');
    if (rel === 'templates/docs/DECISIONS.md') continue;
    const text = fs.readFileSync(file, 'utf8');
    // La ruta fija no la nombra nadie: ni los pasos de adopt ni la plantilla.
    assert.ok(!text.includes('docs/DECISIONS.md'), `${rel} nombra la ruta`);
    if (text.includes('DECISIONS.md')) {
      assert.ok(nombran.has(rel), `${rel} nombra DECISIONS.md`);
    }
  }
  const docs = oneLine(read(BASE, 'common', 'docs.md'));
  assert.match(docs, /van al registro que nombra el `CLAUDE\.md` del proyecto/);
  assert.match(docs, /un ADR por decisión en su carpeta/);
  assert.match(docs, /que es el que vale si no nombra ninguno/);
  assert.match(
    oneLine(read(PLUGIN, 'templates', 'CLAUDE.md')),
    /o la carpeta de ADR del proyecto/,
  );
  const paso7 = oneLine(read(PLUGIN, 'skills', 'adopt', 'SKILL.md'));
  assert.match(
    paso7,
    /Si lo lleva, se queda como está \(E-44\): no se crea `DECISIONS\.md`/,
  );
});

test('TESTING.md y las skills que lo llenan nombran la misma ruta', () => {
  const ruta = 'docs/TESTING.md';
  const diagnosis = read(PLUGIN, 'templates', 'docs', 'TESTING-DIAGNOSIS.md');
  assert.match(
    diagnosis,
    /Lee docs\/TESTING\.md y docs\/TESTING-DIAGNOSIS\.md completos/,
  );
  // E-48: las 16 preguntas, sólo en el diagnóstico; las decisiones y las
  // reglas, sólo en la estrategia.
  const strategy = read(PLUGIN, 'templates', 'docs', 'TESTING.md');
  const questions = /^#### P\d+ ·/gm;
  assert.equal(diagnosis.match(questions).length, 16);
  assert.equal(strategy.match(questions), null);
  assert.ok(strategy.includes('docs/TESTING-DIAGNOSIS.md'));
  for (const section of [/^## 4\. Decisiones/m, /^## 5\. Reglas/m]) {
    assert.match(strategy, section);
    assert.doesNotMatch(diagnosis, section);
  }
  for (const skill of ['adopt', 'test-strategy']) {
    const text = read(PLUGIN, 'skills', skill, 'SKILL.md');
    assert.ok(text.includes(ruta), `${skill} no nombra ${ruta}`);
    assert.ok(
      text.includes('/frontend-standards:test-strategy') ||
        skill === 'test-strategy',
    );
  }
});

test('en pruebas manda TESTING.md, y Vue simula la red con MSW (E-38)', () => {
  const lugares = {
    'common/tests.md': read(BASE, 'common', 'tests.md'),
    'CLAUDE.md': read(PLUGIN, 'templates', 'CLAUDE.md'),
    'TESTING.md': read(PLUGIN, 'templates', 'docs', 'TESTING.md'),
  };
  for (const [name, text] of Object.entries(lugares)) {
    assert.match(
      oneLine(text),
      /manda (él|este archivo|`docs\/TESTING\.md`)/,
      name,
    );
  }
  const vue = oneLine(read(BASE, 'vue', 'unit-tests.md'));
  assert.match(vue, /MSW/);
  assert.doesNotMatch(vue, /cliente HTTP simulado/);
});

test('cada /frontend-standards:<skill> que se nombra existe', () => {
  const skills = new Set(fs.readdirSync(path.join(PLUGIN, 'skills')));
  const files = [
    ...walk(PLUGIN).filter((f) => f.endsWith('.md')),
    path.join(ROOT, 'README.md'),
  ];
  const missing = [];
  for (const file of files) {
    for (const [, name] of read(file).matchAll(
      /\/frontend-standards:([a-z][a-z-]*[a-z])/g,
    )) {
      if (!skills.has(name))
        missing.push(`${path.relative(ROOT, file)}: ${name}`);
    }
  }
  assert.deepEqual(missing, []);
});

test('la marca del estándar es el nombre del plugin, en la base y en la plantilla', () => {
  const name = json(PLUGIN, '.claude-plugin', 'plugin.json').name;
  assert.equal(json(BASE, 'standard.json').estandar, name);
  assert.equal(json(PLUGIN, 'templates', 'standard.json').estandar, name);
});

test('el marketplace apunta al plugin', () => {
  const market = json(ROOT, '.claude-plugin', 'marketplace.json');
  const entry = market.plugins.find((p) => p.name === 'frontend-standards');
  assert.ok(entry);
  assert.ok(
    fs.existsSync(
      path.join(ROOT, entry.source, '.claude-plugin', 'plugin.json'),
    ),
  );
});

test('cada skill tiene name igual a su carpeta y una descripción', () => {
  const skills = fs.readdirSync(path.join(PLUGIN, 'skills'));
  assert.ok(skills.length >= 7);
  for (const skill of skills) {
    const fm = frontmatter(read(PLUGIN, 'skills', skill, 'SKILL.md'));
    assert.ok(fm, `${skill}: sin frontmatter`);
    assert.match(fm, new RegExp(`^name: ${skill}$`, 'm'));
    const description = fm.match(/^description: (.+)$/m)?.[1] ?? '';
    assert.ok(
      description.length > 40 && description.length <= 1024,
      `${skill}: descripción de ${description.length}`,
    );
  }
});

test('las rutas que nombran las skills existen', () => {
  for (const file of walk(path.join(PLUGIN, 'skills')).filter((f) =>
    f.endsWith('SKILL.md'),
  )) {
    for (const [, rel] of read(file).matchAll(
      /\$\{CLAUDE_PLUGIN_ROOT\}\/([\w./-]+[\w])/g,
    )) {
      assert.ok(
        fs.existsSync(path.join(PLUGIN, rel)),
        `${path.relative(ROOT, file)}: no existe ${rel}`,
      );
    }
  }
});

test('los hooks apuntan a scripts que existen', () => {
  const hooks = json(PLUGIN, 'hooks', 'hooks.json').hooks;
  for (const entries of Object.values(hooks)) {
    for (const { hooks: list } of entries) {
      for (const h of list) {
        for (const arg of h.args ?? []) {
          const rel = arg.replace('${CLAUDE_PLUGIN_ROOT}/', '');
          assert.ok(fs.existsSync(path.join(PLUGIN, rel)), `no existe ${rel}`);
        }
      }
    }
  }
});

test('la plantilla de CLAUDE.md cabe en 200 líneas', () => {
  assert.ok(read(PLUGIN, 'templates', 'CLAUDE.md').split('\n').length <= 200);
  assert.ok(read(ROOT, 'CLAUDE.md').split('\n').length <= 200);
});

// El hook de formato no toca lo que no estaba formateado en HEAD (E-33): si la
// plantilla mandara formatear a mano todo lo que se toca, lo desharía.
test('las plantillas piden formatear a mano sólo lo que ya estaba formateado', () => {
  for (const name of ['CLAUDE.md', 'AGENTS.md']) {
    const text = oneLine(read(PLUGIN, 'templates', name));
    const lines = text.match(/[^.]*prettier --write <archivo>[^.]*\./g) ?? [];
    assert.equal(lines.length, 1, `${name}: una sola frase lo dice`);
    assert.match(lines[0], /sólo si el archivo ya estaba formateado/, name);
  }
});

// E-34: la opción que hace leer `.git-blame-ignore-revs` a `git blame` en local
// se pone con el archivo ya creado; puesta antes, `git blame` falla.
test('adopt y la plantilla piden blame.ignoreRevsFile sólo con el archivo creado', () => {
  const command = 'git config blame.ignoreRevsFile .git-blame-ignore-revs';
  const template = oneLine(read(PLUGIN, 'templates', 'CLAUDE.md'));
  const git = template.slice(
    template.indexOf('## Git'),
    template.indexOf('## Dónde vive'),
  );
  assert.ok(git.includes(command), 'la sección Git de la plantilla no lo dice');
  assert.match(git, /sólo si el archivo existe/);
  const adopt = oneLine(adoptSkill());
  const format = adopt.slice(
    adopt.indexOf('5. **El formateo**'),
    adopt.indexOf('6. **El pre-commit nuevo**'),
  );
  const created = format.indexOf(
    '`.git-blame-ignore-revs` en un commit aparte',
  );
  assert.ok(created >= 0, 'el commit de formateo no crea el archivo');
  assert.ok(format.indexOf(command) > created, 'adopt no lo propone después');
});

// E-36: lo que la rama no formatea va a un bloque de `.prettierignore`, y
// TECH-DEBT lo cuenta con un comando que tiene que encontrar ese bloque.
test('el comando de TECH-DEBT cuenta la lista de pendientes que escribe adopt', () => {
  const block = adoptSkill().match(/```gitignore\n([\s\S]*?)```/)?.[1];
  assert.ok(block, 'adopt no enseña la lista de pendientes');
  const lines = block
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  const header = lines.filter((l) => l.startsWith('#'));
  const row = read(PLUGIN, 'templates', 'docs', 'TECH-DEBT.md')
    .split('\n')
    .find((l) => l.includes('.prettierignore') && l.includes('sed '));
  assert.ok(row, 'TECH-DEBT no cuenta la lista');
  const command = row.match(/`(sed [^`]+)`/)[1].replaceAll('\\|', '|');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'frontend-standards-'));
  try {
    fs.writeFileSync(
      path.join(dir, '.prettierignore'),
      ['/.claude/rules/', '', ...header, '/src/a.ts', '/src/b.vue', ''].join(
        '\n',
      ),
    );
    const r = spawnSync('sh', ['-c', command], { cwd: dir, encoding: 'utf8' });
    assert.equal(r.stdout.trim(), '2', r.stderr);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// Las palabras viven en un archivo local que no se sube: así el repo no nombra
// lo que no debe contener.
const FORBIDDEN_FILE = path.join(ROOT, 'tests', 'forbidden-words.local.txt');
const forbiddenWords = fs.existsSync(FORBIDDEN_FILE)
  ? read(FORBIDDEN_FILE)
      .split('\n')
      .map((w) => w.trim())
      .filter(Boolean)
  : [];

test(
  'nada del trabajo ni de clientes',
  { skip: !forbiddenWords.length && 'sin tests/forbidden-words.local.txt' },
  () => {
    const escaped = forbiddenWords.map((w) =>
      w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
    );
    const forbidden = new RegExp(escaped.join('|'), 'i');
    const files = walk(ROOT).filter(
      (f) => f !== FORBIDDEN_FILE && !f.endsWith('package-lock.json'),
    );
    for (const file of files) {
      assert.doesNotMatch(read(file), forbidden, path.relative(ROOT, file));
    }
  },
);
