#!/usr/bin/env node
// Lee un proyecto y dice qué toma del plugin: su stack (un paquete de
// stacks/), los conjuntos de rules, la configuración de Stylelint, los scripts,
// dependencias y permisos que le tocan, y lo que el proyecto ya tiene (linters,
// gestor de hooks de git y los nombres reales de sus scripts). Un script o un
// permiso de una herramienta sólo sale si el proyecto la tiene o la instala la
// adopción. `adopt` sigue esta salida en vez de suponerla. No escribe nada.
//
//   node detect.mjs                     el directorio actual
//   node detect.mjs --proyecto <dir>
//
// Sale con 1 si el proyecto no tiene package.json.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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

// Qué herramienta corre cada script, por su comando.
const TOOLS = {
  lint: /\b(?:eslint|oxlint)\b/,
  estilos: /\bstylelint\b/,
  tipos: /\b(?:vue-tsc|tsc)\b/,
  muerto: /\bknip\b/,
};

function gitHooks(proyecto, deps) {
  const has = (name) => fs.existsSync(path.join(proyecto, name));
  if (
    deps.has('lefthook') ||
    ['lefthook.yml', 'lefthook.yaml', '.lefthook.yml'].some(has)
  )
    return 'lefthook';
  if (deps.has('husky') || has('.husky')) return 'husky';
  return null;
}

export function detect({ proyecto = process.cwd(), plugin = PLUGIN } = {}) {
  const manifestFile = path.join(proyecto, 'package.json');
  if (!fs.existsSync(manifestFile)) {
    throw new DetectError(`${proyecto} no tiene package.json.`);
  }
  const manifest = readJson(manifestFile);
  const deps = new Set(
    Object.keys({ ...manifest.dependencies, ...manifest.devDependencies }),
  );
  const avisos = [];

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

  const conjuntos = ['common', 'ux'];
  // BEMIT pide parciales y mixins: sólo con Sass.
  if (deps.has('sass') || deps.has('sass-embedded')) conjuntos.push('bemit');
  if (deps.has('typescript')) conjuntos.push('typescript');
  if (deps.has('@playwright/test')) conjuntos.push('playwright');
  for (const { conjunto, si } of stack?.conjuntos ?? []) {
    if (!si || deps.has(si)) conjuntos.push(conjunto);
  }

  const files = fs.readdirSync(proyecto);
  const lint = Object.fromEntries(
    Object.entries(CONFIGS).map(([tool, re]) => [
      tool,
      files.find((f) => re.test(f)) ?? null,
    ]),
  );
  const projectScripts = manifest.scripts ?? {};
  const scripts = Object.fromEntries(
    Object.entries(TOOLS).map(([kind, re]) => {
      const found = Object.entries(projectScripts).filter(([, command]) =>
        re.test(command),
      );
      // Un build que también corre `tsc` no es el script de tipos si hay otro.
      const plain = found.filter(([, command]) => !/\bbuild\b/.test(command));
      return [kind, (plain.length ? plain : found).map(([name]) => name)];
    }),
  );
  const hooksDeGit = gitHooks(proyecto, deps);

  const paquete = stack && packageOf(stack, plugin, projectScripts, hooksDeGit);
  // Lo que la adopción instala cuenta como presente.
  const tools = new Set([
    ...deps,
    ...(paquete?.dependencias ?? []).map(packageName),
  ]);
  if (paquete) {
    paquete.scripts = resolveScripts(paquete.scripts, tools, projectScripts);
  }

  const permisos = { allow: [...(stack?.permisos ?? [])], deny: [] };
  for (const [tool, { allow = [], deny = [] }] of Object.entries(PERMISOS)) {
    if (!tools.has(tool)) continue;
    permisos.allow.push(...allow);
    permisos.deny.push(...deny);
  }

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
    proyecto: { lint, hooksDeGit, scripts },
    avisos,
  };
}

// Lo que corre el pre-commit: se instala con él y no con lo demás.
const PRE_COMMIT = ['husky', 'lint-staged'];

/**
 * El paquete del stack con sus scripts sin resolver todavía. El pre-commit
 * (`prepare`, `lint-staged` y las dependencias que lo corren) va aparte: entra
 * en el último commit de la adopción, con la deuda pagada (E-25). Instaladas
 * antes, sin su configuración, knip las da por sin uso. Con lefthook, ni husky
 * ni lint-staged: el proyecto ya tiene su gestor de hooks de git.
 */
function packageOf(stack, plugin, projectScripts, hooksDeGit) {
  const rel = (file) => path.relative(plugin, path.join(stack.dir, file));
  const pkg = readJson(path.join(stack.dir, stack.scripts));
  const own = hooksDeGit === 'lefthook';
  const { prepare, ...scripts } = pkg.scripts;
  const runsPreCommit = (d) => PRE_COMMIT.includes(packageName(d));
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
    dependencias: pkg.devDependencies.filter((d) => !runsPreCommit(d)),
  };
}

/**
 * Los scripts del paquete sin los de herramientas que no habrá (`{ "si": … }`)
 * y `verify` encadenando sólo los pasos que existen, en el paquete o en el
 * proyecto (el `build` es del proyecto).
 */
function resolveScripts({ scripts, verify }, tools, projectScripts) {
  const out = {};
  for (const [name, value] of Object.entries(scripts)) {
    if (typeof value === 'string') out[name] = value;
    else if (tools.has(value.si)) out[name] = value.valor;
  }
  out.verify = verify
    .filter((name) => name in out || name in projectScripts)
    .map((name) => `npm run ${name}`)
    .join(' && ');
  return out;
}

function main() {
  const args = process.argv.slice(2);
  let proyecto = process.cwd();
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--proyecto' && args[i + 1])
      proyecto = path.resolve(args[++i]);
    else {
      process.stderr.write(`Opción desconocida: ${args[i]}\n`);
      process.exit(1);
    }
  }
  try {
    process.stdout.write(`${JSON.stringify(detect({ proyecto }), null, 2)}\n`);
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
