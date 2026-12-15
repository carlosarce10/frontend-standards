#!/usr/bin/env node
// Lee un proyecto y dice qué toma del plugin: su stack (un paquete de
// stacks/), los conjuntos de rules, la configuración de Stylelint y lo que el
// proyecto ya tiene (linters, gestor de hooks de git y los nombres reales de
// sus scripts). `adopt` sigue esta salida en vez de suponerla. No escribe nada.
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
  const scripts = Object.fromEntries(
    Object.entries(TOOLS).map(([kind, re]) => {
      const found = Object.entries(manifest.scripts ?? {}).filter(
        ([, command]) => re.test(command),
      );
      // Un build que también corre `tsc` no es el script de tipos si hay otro.
      const plain = found.filter(([, command]) => !/\bbuild\b/.test(command));
      return [kind, (plain.length ? plain : found).map(([name]) => name)];
    }),
  );

  const rel = (file) => path.relative(plugin, path.join(stack.dir, file));
  return {
    stack: stack?.stack ?? null,
    conjuntos,
    stylelint: stack
      ? Object.fromEntries(
          Object.entries(stack.stylelint).map(([k, v]) => [
            k,
            resolve(v, deps),
          ]),
        )
      : { vue: false, themeTriplets: false, vendorClasses: [] },
    paquete: stack
      ? {
          lint: stack.lint,
          copia: stack.copia.map((c) => ({ de: rel(c.de), a: c.a })),
          scripts: rel(stack.scripts),
          claude: rel(stack.claude),
          permisos: stack.permisos,
        }
      : null,
    proyecto: { lint, hooksDeGit: gitHooks(proyecto, deps), scripts },
    avisos,
  };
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
