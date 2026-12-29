#!/usr/bin/env node
// Lee un proyecto y dice qué toma del plugin: su stack (un paquete de
// stacks/), los conjuntos de rules, la configuración de Stylelint, los scripts,
// dependencias y permisos que le tocan, y lo que el proyecto ya tiene (si el
// repo tiene commits, linters, gestor de hooks de git, si su pre-commit
// formatea, los nombres reales de sus scripts, las opciones que les faltan a
// los de lint, si lintean con otro linter que el del stack, cómo se integra en
// su rama y si los SHA de .git-blame-ignore-revs están en ella). Un script o un
// permiso de una herramienta sólo sale si el proyecto la tiene o la instala la
// adopción. Las rules de formularios y de datos, sólo si el código los usa
// (usage.mjs). `adopt` sigue esta salida en vez de suponerla. No escribe nada.
//
//   node detect.mjs                     el directorio actual
//   node detect.mjs --proyecto <dir>
//   node detect.mjs --rama origin/<rama de integración>
//
// Sin --rama, la rama de integración es la que sigue la rama actual (su
// upstream) o, sin upstream, HEAD.
//
// Sale con 1 si el proyecto no tiene package.json.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { usage } from './usage.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const PLUGIN = path.resolve(HERE, '../..');

export class DetectError extends Error {}

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

// Permisos de una herramienta, por el nombre de su paquete.
const PERMISOS = readJson(path.join(HERE, 'permisos.json'));

// El nombre de un paquete en una línea de dependencias del paquete del stack:
// `oxlint@1.98.0`, `typescript@>=5.9 <6.1`, `@scope/nombre@^1`.
const packageName = (spec) => spec.match(/^@?[^@\s]+/)[0];

/** Los paquetes de stacks/, con su carpeta. */
export function stacks(plugin = PLUGIN) {
  const dir = path.join(plugin, 'stacks');
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => ({
      dir: path.join(dir, e.name),
      ...readJson(path.join(dir, e.name, 'stack.json')),
    }))
    .sort((a, b) => a.stack.localeCompare(b.stack));
}

// Un valor de stack.json que depende de una dependencia: `{ "si": "vuetify" }`
// es true o false; con `valor`, es ese valor o, sin la dependencia, una lista
// vacía.
const resolve = (value, deps) => {
  if (!value || typeof value !== 'object' || !('si' in value)) return value;
  if (!('valor' in value)) return deps.has(value.si);
  return deps.has(value.si) ? value.valor : [];
};

const CONFIGS = {
  eslint: /^eslint\.config\.[cm]?[jt]s$/,
  oxlint: /^(?:\.oxlintrc\.jsonc?|oxlint\.config\.[cm]?[jt]s)$/,
  stylelint:
    /^(?:stylelint\.config\.[cm]?js|\.stylelintrc(?:\.(?:json|ya?ml|[cm]?js))?)$/,
  knip: /^\.?knip(?:\.config)?\.(?:jsonc?|[cm]?[jt]s)$/,
};

// Qué paso corre cada script, por su comando: las comprobaciones son las
// claves de `proyecto.scripts`, y `formatea` (reescribe todo el repo) va
// aparte, en `proyecto.formatea`, para que `adopt` no lo corra.
const TOOLS = {
  formato: /\bprettier\b[^&|;]*\s--(?:check|list-different)\b/,
  formatea: /\bprettier\b[^&|;]*\s--write\b/,
  lint: /\b(?:eslint|oxlint)\b/,
  estilos: /\bstylelint\b/,
  tipos: /\b(?:vue-tsc|tsc)\b/,
  pruebas: /\b(?:vitest|jest)\b/,
  e2e: /\bplaywright test\b/,
  muerto: /\bknip\b/,
};
// Los pasos que comprueban algo; `formatea` reescribe y no lo es.
const CHECKS = Object.keys(TOOLS).filter((kind) => kind !== 'formatea');

/** El paso que corre un comando, o null. */
const kindOf = (command) =>
  Object.keys(TOOLS).find((kind) => TOOLS[kind].test(command)) ?? null;

// Un script de build, de vigilancia o de desarrollo no es una comprobación
// aunque corra la herramienta: `build:server` con `tsc` emite, y
// `test:unit:watch` no termina. Uno que arregla o reescribe (`--fix`,
// `--write`) tampoco. Un build que también corre `tsc` no es el de tipos;
// `--build` es un flag de tsc y no cuenta.
function isCheck(kind, name, command) {
  if (/\b(?:build|watch|dev)\b/.test(name)) return false;
  if (/--(?:watch|fix|write)\b/.test(command)) return false;
  return kind !== 'tipos' || !/(?<!-)\bbuild\b/.test(command);
}

// Las opciones con que el hook de cierre corre cada linter (E-28): un script
// de lint o de estilos que ya existe las lleva también, o `verify` y el CI
// dejan pasar lo que el hook bloquea (E-39). `si`: sólo si el proyecto tiene o
// instala ese paquete. `config`: la misma opción en la configuración de
// oxlint (`options`, en JSON o en `oxlint.config.ts`), que también vale.
const MAX_WARNINGS_0 = /\s--max-warnings[=\s]+0(?!\S)/;
const OPCIONES = [
  {
    tool: /\boxlint\b/,
    opciones: [
      {
        flag: '--type-aware',
        si: 'oxlint-tsgolint',
        ok: /\s--type-aware\b/,
        config: /\btypeAware["']?\s*:\s*true\b/,
      },
      {
        flag: '--deny-warnings',
        ok: /\s--deny-warnings\b|\s--max-warnings[=\s]+0(?!\S)/,
        config: /\b(?:denyWarnings["']?\s*:\s*true|maxWarnings["']?\s*:\s*0)\b/,
      },
    ],
  },
  {
    tool: /\beslint\b/,
    opciones: [{ flag: '--max-warnings 0', ok: MAX_WARNINGS_0 }],
  },
  {
    tool: /\bstylelint\b/,
    opciones: [
      { flag: '--max-warnings 0', ok: /\s--(?:max-warnings|mw)[=\s]+0(?!\S)/ },
    ],
  },
];

// Los linters que corre un comando.
const LINTERS = { eslint: /\beslint\b/, oxlint: /\boxlint\b/ };
const lintersOf = (command) =>
  Object.keys(LINTERS).filter((linter) => LINTERS[linter].test(command));

/**
 * Las opciones de `OPCIONES` que le faltan a un comando, mirando cada tramo
 * por separado (`a && b`): un script que sólo llama a otros no corre ningún
 * linter y no le falta nada.
 */
function missingOptions(command, tools, configs) {
  const missing = [];
  for (const segment of command.split(/&&|\|\||[;|]/)) {
    for (const { tool, opciones } of OPCIONES) {
      if (!tool.test(segment)) continue;
      for (const { flag, si, ok, config } of opciones) {
        if (si && !tools.has(si)) continue;
        if (ok.test(` ${segment} `)) continue;
        if (config && configs.some((text) => config.test(text))) continue;
        if (!missing.includes(flag)) missing.push(flag);
      }
    }
  }
  return missing;
}

/**
 * Si la carpeta está en un repo git y si ese repo tiene commits:
 * `sin-repo`, `sin-commits` o `con-commits`. Sin git instalado, `sin-repo`.
 */
function gitState(proyecto) {
  const git = (...args) =>
    spawnSync('git', args, { cwd: proyecto, stdio: 'ignore' }).status === 0;
  if (!git('rev-parse', '--is-inside-work-tree')) return 'sin-repo';
  return git('rev-parse', '--verify', '--quiet', 'HEAD')
    ? 'con-commits'
    : 'sin-commits';
}

// Cómo se integra en una rama (E-43): en sus últimos commits de primer padre,
// los merges, los PR aplastados de GitHub («asunto (#n)») y los demás:
// directos, o de un rebase, que no deja rastro. Un método sale si lo usa más
// de la mitad. Y los SHA de .git-blame-ignore-revs que no están en esa rama:
// git blame los salta sin avisar.
const MUESTRA = 40;
const METODO = { merge: 'merge', squash: 'squash', directos: 'directo' };

function integration(proyecto, rama) {
  const git = (...args) =>
    spawnSync('git', args, { cwd: proyecto, encoding: 'utf8' });
  const upstream = git(
    'rev-parse',
    '--abbrev-ref',
    '--symbolic-full-name',
    '@{upstream}',
  );
  const ref =
    rama ?? ((upstream.status === 0 && upstream.stdout.trim()) || 'HEAD');
  const integracion = {
    rama: ref,
    commits: 0,
    merge: 0,
    squash: 0,
    directos: 0,
    metodo: null,
  };
  const log = git(
    'log',
    '--first-parent',
    `-n${MUESTRA}`,
    '--format=%P%x09%s',
    ref,
    '--',
  );
  if (log.status !== 0) return { integracion, ignoreRevs: null, existe: false };
  for (const line of log.stdout.split('\n').filter(Boolean)) {
    const [parents, subject = ''] = line.split('\t');
    integracion.commits++;
    if (parents.trim().split(' ').length > 1) integracion.merge++;
    else if (/\(#\d+\)$/.test(subject.trim())) integracion.squash++;
    else integracion.directos++;
  }
  const [top] = Object.keys(METODO).sort(
    (a, b) => integracion[b] - integracion[a],
  );
  if (integracion[top] * 2 > integracion.commits) {
    integracion.metodo = METODO[top];
  }

  const file = path.join(proyecto, '.git-blame-ignore-revs');
  let ignoreRevs = null;
  if (fs.existsSync(file)) {
    const shas = fs
      .readFileSync(file, 'utf8')
      .split('\n')
      .map((line) => line.replace(/#.*/, '').trim())
      .filter(Boolean);
    ignoreRevs = {
      shas: shas.length,
      fuera: shas.filter(
        (sha) => git('merge-base', '--is-ancestor', sha, ref).status !== 0,
      ),
    };
  }
  return { integracion, ignoreRevs, existe: true };
}

// La configuración de lefthook, en cualquiera de sus formatos de texto.
const LEFTHOOK = [
  'lefthook.yml',
  'lefthook.yaml',
  '.lefthook.yml',
  '.lefthook.yaml',
  'lefthook.json',
  '.lefthook.json',
  'lefthook.toml',
  '.lefthook.toml',
];

function gitHooks(proyecto, deps) {
  const has = (name) => fs.existsSync(path.join(proyecto, name));
  if (deps.has('lefthook') || LEFTHOOK.some(has)) return 'lefthook';
  if (deps.has('husky') || has('.husky')) return 'husky';
  return null;
}

// `prettier --write` (o `-w`) en un mismo comando de una línea.
const WRITES = /\bprettier\b[^&|;\n"'`]*\s(?:--write|-w)\b/;
// Un script del proyecto que llama el hook: `npm run precommit`.
const RUNS_SCRIPT =
  /\b(?:npm run|pnpm(?: run)?|yarn(?: run)?|bun run)\s+([\w:.-]+)/g;
const LINT_STAGED_TEXT = [
  '.lintstagedrc',
  '.lintstagedrc.json',
  '.lintstagedrc.yaml',
  '.lintstagedrc.yml',
];
const LINT_STAGED_JS =
  /^(?:\.lintstagedrc\.[cm]?js|lint-staged\.config\.[cm]?[jt]s)$/;

/**
 * Si el pre-commit que ya tiene el proyecto formatea con Prettier (E-35):
 * `true`, `false` o `null` cuando leyendo texto no se sabe (un `lint-staged` en
 * JS que no lo escribe tal cual, o lefthook sin una configuración que se
 * encuentre); con `null`, `porque` dice por qué. Los scripts que llama el hook
 * se leen un nivel. Ni importa código del proyecto ni interpreta YAML.
 */
function preCommitFormats(proyecto, manifest, hooksDeGit) {
  const read = (name) => {
    const file = path.join(proyecto, name);
    return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
  };
  let hook = null;
  if (hooksDeGit === 'husky') {
    // husky 4 lo guardaba en package.json.
    hook =
      read('.husky/pre-commit') ??
      manifest.husky?.hooks?.['pre-commit'] ??
      null;
  } else if (hooksDeGit === 'lefthook') {
    const found = LEFTHOOK.map(read).filter((text) => text !== null);
    if (!found.length) {
      return {
        formatea: null,
        porque: 'no encuentro la configuración de lefthook',
      };
    }
    hook = found.join('\n');
  }
  if (hook === null) return { formatea: false };
  const scripts = manifest.scripts ?? {};
  const called = [...hook.matchAll(RUNS_SCRIPT)]
    .map(([, name]) => scripts[name])
    .filter(Boolean);
  const text = [hook, ...called].join('\n');
  if (WRITES.test(text)) return { formatea: true };
  if (!/\blint-staged\b/.test(text)) return { formatea: false };
  const configs = [
    manifest['lint-staged'] && JSON.stringify(manifest['lint-staged']),
    ...LINT_STAGED_TEXT.map(read),
  ].filter(Boolean);
  if (configs.some((config) => WRITES.test(config))) return { formatea: true };
  const js = fs.readdirSync(proyecto).filter((f) => LINT_STAGED_JS.test(f));
  if (js.some((f) => WRITES.test(read(f)))) return { formatea: true };
  if (!js.length) return { formatea: false };
  return {
    formatea: null,
    porque: `su lint-staged está en JS (${js.join(', ')})`,
  };
}

export function detect({
  proyecto = process.cwd(),
  plugin = PLUGIN,
  rama = null,
} = {}) {
  const manifestFile = path.join(proyecto, 'package.json');
  if (!fs.existsSync(manifestFile)) {
    throw new DetectError(`${proyecto} no tiene package.json.`);
  }
  const manifest = readJson(manifestFile);
  const deps = new Set(
    Object.keys({ ...manifest.dependencies, ...manifest.devDependencies }),
  );
  const avisos = [];
  const git = gitState(proyecto);
  if (git === 'sin-commits') {
    avisos.push(
      'El repo no tiene commits: antes de nada va el commit de lo que dejó el generador (ver «Commits», E-40).',
    );
  }
  let integracion = null;
  let ignoreRevs = null;
  if (git === 'con-commits') {
    const found = integration(proyecto, rama);
    ({ integracion, ignoreRevs } = found);
    const { rama: ref, commits, merge, squash, directos, metodo } = integracion;
    if (!found.existe) {
      avisos.push(
        `No encuentro la rama ${ref}: pasa la de integración con --rama (ver «Commits», E-43).`,
      );
    } else if (metodo === 'squash') {
      avisos.push(
        `En ${ref}, ${squash} de los últimos ${commits} commits son PR aplastados: confirma que se integra con squash; así, la adopción va en dos PR (ver «Commits», E-43).`,
      );
    } else if (!metodo) {
      avisos.push(
        `No sé cómo se integra en ${ref} (de los últimos ${commits} commits, ${merge} merges, ${squash} PR aplastados y ${directos} directos): pregunta (ver «Commits», E-43).`,
      );
    }
    if (ignoreRevs?.fuera.length) {
      avisos.push(
        `.git-blame-ignore-revs lleva ${ignoreRevs.fuera.length} SHA que no están en ${ref}. Si son de una rama que se integra con squash o con rebase, no van a estar nunca, y git blame los salta sin avisar: léelos de la rama después de integrar (E-43).`,
      );
    }
  }

  const candidatos = stacks(plugin).filter((s) =>
    s.detecta.some((d) => deps.has(d)),
  );
  if (candidatos.length > 1) {
    avisos.push(
      `Detecta más de un stack (${candidatos.map((s) => s.stack).join(', ')}): pregunta cuál.`,
    );
  } else if (!candidatos.length) {
    avisos.push('Ningún stack del plugin: sólo los conjuntos del núcleo.');
  }
  const stack = candidatos.length === 1 ? candidatos[0] : null;

  const { usa, evidencia, avisos: deUso } = usage(proyecto, deps);
  avisos.push(...deUso);

  const conjuntos = ['common', 'ux'];
  if (usa.formularios) conjuntos.push('forms');
  // BEMIT pide parciales y mixins: sólo con Sass.
  if (deps.has('sass') || deps.has('sass-embedded')) conjuntos.push('bemit');
  if (deps.has('typescript')) conjuntos.push('typescript');
  if (deps.has('@playwright/test')) conjuntos.push('playwright');
  // `si`, una dependencia; `usa`, algo que tiene que estar en el código.
  for (const { conjunto, si, usa: que } of stack?.conjuntos ?? []) {
    if ((!si || deps.has(si)) && (!que || usa[que])) conjuntos.push(conjunto);
  }

  const files = fs.readdirSync(proyecto);
  const lint = Object.fromEntries(
    Object.entries(CONFIGS).map(([tool, re]) => [
      tool,
      files.find((f) => re.test(f)) ?? null,
    ]),
  );
  const projectScripts = manifest.scripts ?? {};
  const named = (test) =>
    Object.entries(projectScripts)
      .filter(([name, command]) => test(name, command))
      .map(([name]) => name);
  const scripts = Object.fromEntries(
    CHECKS.map((kind) => [
      kind,
      named(
        (name, command) =>
          TOOLS[kind].test(command) && isCheck(kind, name, command),
      ),
    ]),
  );
  const formatea = named((_, command) => TOOLS.formatea.test(command));
  const hooksDeGit = gitHooks(proyecto, deps);
  const preCommit = preCommitFormats(proyecto, manifest, hooksDeGit);
  if (preCommit.formatea === null) {
    avisos.push(
      `No sé si el pre-commit formatea: ${preCommit.porque}. Pregunta antes de decidir el orden de los commits (E-35).`,
    );
  }

  const paquete = stack && packageOf(stack, plugin, projectScripts, hooksDeGit);
  // Lo que la adopción instala cuenta como presente.
  const tools = new Set([
    ...deps,
    ...(paquete?.dependencias ?? []).map(packageName),
  ]);
  // Los scripts con sus nombres reales: los del proyecto si ya hacen lo mismo,
  // y si no, los que propone el paquete.
  let real = { checks: [], formatea: [] };
  const stackLint = paquete?.scripts.scripts.lint;
  if (paquete) {
    ({ scripts: paquete.scripts, ...real } = resolveScripts(
      paquete.scripts,
      tools,
      projectScripts,
      { ...scripts, formatea },
    ));
  }

  // Un lint que no corre el linter del stack (E-41). Sin script de lint,
  // cuenta la configuración: el hook de cierre corre todo linter que la tenga.
  // Con React y ESLint, el puente es eslint-plugin-oxlint en la versión de
  // oxlint del paquete.
  let linterAjeno = null;
  const run = new Set(
    scripts.lint.length
      ? scripts.lint.flatMap((name) => lintersOf(projectScripts[name]))
      : Object.keys(LINTERS).filter((linter) => lint[linter]),
  );
  if (paquete && run.size && !run.has(paquete.lint)) {
    const [linter] = run;
    const oxlint = paquete.dependencias.find(
      (d) => packageName(d) === 'oxlint',
    );
    const puente =
      paquete.lint === 'oxlint' && linter === 'eslint' && oxlint
        ? `eslint-plugin-oxlint@${oxlint.slice('oxlint@'.length)}`
        : null;
    linterAjeno = {
      linter,
      scripts: scripts.lint,
      comando: stackLint,
      puente,
    };
    const origen = scripts.lint.length
      ? `El lint del proyecto (${scripts.lint.join(', ')}) corre ${linter}`
      : `El proyecto no tiene script de lint, pero sí ${lint[linter]} (el hook de cierre corre ${linter})`;
    avisos.push(
      puente
        ? `${origen} y el stack lintea con ${paquete.lint}: propón pasar a ${paquete.lint} antes de mirar sus opciones (paso 8, E-41).`
        : `${origen} y el stack lintea con ${paquete.lint}: esa dirección no tiene camino medido; dilo y pregunta (paso 8, E-41).`,
    );
  }

  // Los scripts de lint y de estilos que ya existen, con las opciones que les
  // faltan (E-39).
  const oxlintConfig = lint.oxlint
    ? [fs.readFileSync(path.join(proyecto, lint.oxlint), 'utf8')]
    : [];
  const opcionesQueFaltan = {};
  for (const name of new Set([...scripts.lint, ...scripts.estilos])) {
    const missing = missingOptions(projectScripts[name], tools, oxlintConfig);
    if (!missing.length) continue;
    opcionesQueFaltan[name] = missing;
    avisos.push(
      `El script ${name} no pasa ${missing.join(' ni ')} a su linter, y el hook de cierre sí: \`verify\` y el CI dejarían pasar lo que el hook bloquea. Propón añadirlas (paso 8, E-39).`,
    );
  }

  const permisos = { allow: [...(stack?.permisos ?? [])], deny: [] };
  for (const [tool, { allow = [], deny = [] }] of Object.entries(PERMISOS)) {
    if (!tools.has(tool)) continue;
    permisos.allow.push(...allow);
    permisos.deny.push(...deny);
  }
  // `npm run` con los nombres reales: la plantilla no nombra scripts.
  const npmRun = (names) =>
    [...new Set(names)].map((n) => `Bash(npm run ${n})`);
  const hasVerify = Boolean(paquete) || 'verify' in projectScripts;
  permisos.allow.push(
    ...npmRun([
      ...real.checks,
      ...CHECKS.flatMap((kind) => scripts[kind]),
      ...(hasVerify ? ['verify'] : []),
    ]),
  );
  permisos.deny.push(...npmRun([...real.formatea, ...formatea]));

  return {
    stack: stack?.stack ?? null,
    conjuntos,
    stylelint: {
      ...(stack
        ? Object.fromEntries(
            Object.entries(stack.stylelint).map(([k, v]) => [
              k,
              resolve(v, deps),
            ]),
          )
        : { vue: false, themeTriplets: false, vendorClasses: [] }),
      // Los prefijos de capa y los puntos de quiebre en mixins son de `bemit`.
      bemit: conjuntos.includes('bemit'),
    },
    paquete,
    permisos,
    proyecto: {
      git,
      usa,
      evidencia,
      lint,
      hooksDeGit,
      preCommitFormatea: preCommit.formatea,
      scripts,
      opcionesQueFaltan,
      linterAjeno,
      formatea,
      integracion,
      ignoreRevs,
    },
    avisos,
  };
}

// Lo que corre el pre-commit: se instala con él y no con lo demás.
const PRE_COMMIT = ['husky', 'lint-staged'];
// El plugin de Prettier del orden de imports (presets/prettier.imports.js).
const FORMATEO = ['@ianvs/prettier-plugin-sort-imports'];

/**
 * El paquete del stack con sus scripts sin resolver todavía. El pre-commit
 * (`prepare`, `lint-staged` y las dependencias que lo corren) va aparte: entra
 * en el último commit de la adopción, con la deuda pagada (E-25). Instaladas
 * antes, sin su configuración, knip las da por sin uso. Con lefthook, ni husky
 * ni lint-staged: el proyecto ya tiene su gestor de hooks de git. El orden de
 * imports también va aparte, en el commit que lo enciende justo antes del
 * formateo (E-29): encendido antes, un pre-commit que ya formatea reordenaría
 * cada archivo que toca un commit de deuda.
 */
function packageOf(stack, plugin, projectScripts, hooksDeGit) {
  const rel = (file) => path.relative(plugin, path.join(stack.dir, file));
  const pkg = readJson(path.join(stack.dir, stack.scripts));
  const own = hooksDeGit === 'lefthook';
  const { prepare, ...scripts } = pkg.scripts;
  const runsPreCommit = (d) => PRE_COMMIT.includes(packageName(d));
  const sortsImports = (d) => FORMATEO.includes(packageName(d));
  return {
    lint: stack.lint,
    copia: stack.copia.map((c) => ({ de: rel(c.de), a: c.a })),
    claude: rel(stack.claude),
    scripts: { scripts, verify: pkg.verify },
    preCommit: own
      ? null
      : {
          prepare,
          'lint-staged': pkg['lint-staged'],
          dependencias: pkg.devDependencies.filter(runsPreCommit),
        },
    formateo: { dependencias: pkg.devDependencies.filter(sortsImports) },
    dependencias: pkg.devDependencies.filter(
      (d) => !runsPreCommit(d) && !sortsImports(d),
    ),
  };
}

const escapeRe = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Los scripts que se proponen y `verify` con los nombres reales. Un script del
 * paquete no se propone si el proyecto ya lo tiene, con ese nombre o con otro
 * que corre lo mismo (`test:unit` en vez de `test`), ni si es de una
 * herramienta que no habrá (`{ "si": … }`); uno que sólo usa otro del paquete
 * (`build:e2e` en `test:e2e`) se propone sólo con ése. `verify` encadena los
 * pasos que existen, en el paquete o en el proyecto (el `build` es del
 * proyecto). Devuelve también los nombres reales de las comprobaciones y del
 * formateo de todo el repo, para los permisos.
 */
function resolveScripts({ scripts, verify }, tools, projectScripts, found) {
  const commandOf = (value) =>
    typeof value === 'string' ? value : value.valor;
  const out = {};
  const real = {};
  for (const [name, value] of Object.entries(scripts)) {
    const kind = kindOf(commandOf(value));
    if (name in projectScripts) real[name] = name;
    else if (kind && found[kind].length) real[name] = found[kind][0];
    else if (typeof value === 'string' || tools.has(value.si)) {
      real[name] = name;
      out[name] = commandOf(value);
    }
  }
  for (const name of Object.keys(out)) {
    const uses = new RegExp(`\\bnpm run ${escapeRe(name)}(?![\\w:-])`);
    const users = Object.keys(scripts).filter(
      (other) => other !== name && uses.test(commandOf(scripts[other])),
    );
    if (users.length && !users.some((user) => user in out)) {
      delete out[name];
      delete real[name];
    }
  }
  const steps = [
    ...new Set(
      verify
        .map((name) => real[name] ?? (name in projectScripts ? name : null))
        .filter(Boolean),
    ),
  ];
  out.verify = steps.map((name) => `npm run ${name}`).join(' && ');
  const named = (wanted) =>
    Object.entries(real)
      .filter(([name]) => wanted(kindOf(commandOf(scripts[name]))))
      .map(([, realName]) => realName);
  return {
    scripts: out,
    checks: [...steps, ...named((kind) => CHECKS.includes(kind))],
    formatea: named((kind) => kind === 'formatea'),
  };
}

function main() {
  const args = process.argv.slice(2);
  let proyecto = process.cwd();
  let rama = null;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--proyecto' && args[i + 1])
      proyecto = path.resolve(args[++i]);
    else if (args[i] === '--rama' && args[i + 1]) rama = args[++i];
    else {
      process.stderr.write(`Opción desconocida: ${args[i]}\n`);
      process.exit(1);
    }
  }
  try {
    process.stdout.write(
      `${JSON.stringify(detect({ proyecto, rama }), null, 2)}\n`,
    );
  } catch (error) {
    if (!(error instanceof DetectError) && !(error instanceof SyntaxError)) {
      throw error;
    }
    process.stderr.write(`${error.message}\n`);
    process.exit(1);
  }
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  main();
}
