// La forma del plugin: rules con paths, versiones alineadas, skills válidas y
// nada que pertenezca a un trabajo o a un cliente.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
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

test('la versión es la misma en plugin.json y en standard.json', () => {
  assert.equal(
    json(PLUGIN, '.claude-plugin', 'plugin.json').version,
    json(BASE, 'standard.json').version,
  );
});

test('las rules del núcleo no nombran nada de un stack', () => {
  const stackDir = path.join(PLUGIN, 'stacks');
  const paquetes = fs
    .readdirSync(stackDir)
    .map((s) => json(stackDir, s, 'stack.json'));
  const deStack = new Set(
    paquetes.flatMap((p) => p.conjuntos.map((c) => c.conjunto)),
  );
  const escape = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const words = paquetes.flatMap((p) =>
    p.vocabulario.map((w) => ({
      stack: p.stack,
      word: w,
      re: new RegExp(`(?<![\\w-])${escape(w)}(?![\\w-])`),
    })),
  );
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
