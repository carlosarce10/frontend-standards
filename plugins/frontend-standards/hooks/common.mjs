// Utilidades compartidas por los hooks. Sin dependencias: sólo Node.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));

/**
 * Nombre del estándar, leído de la base del plugin. Un proyecto lo adoptó si
 * su `.claude/standard.json` dice lo mismo en `estandar`: otros estándares usan
 * el mismo archivo, y en sus repos los hooks no deben hacer nada.
 */
export const ESTANDAR = JSON.parse(
  fs.readFileSync(
    path.join(HERE, '..', 'rules', 'base', 'standard.json'),
    'utf8',
  ),
).estandar;

export const ESLINT_FILE = /\.(?:[cm]?[jt]sx?|vue)$/;
// oxlint sólo lee bien JavaScript y TypeScript: un .vue se queda para ESLint.
export const OXLINT_FILE = /\.(?:[cm]?[jt]sx?)$/;
export const STYLELINT_FILE = /\.(?:vue|s?css)$/;
export const TYPED_FILE = /\.(?:[cm]?tsx?|vue)$/;

/**
 * Tope de todo el Stop, en milisegundos, para todas las herramientas y todos
 * los proyectos juntos. Tiene que caber, con margen, en el `timeout` del Stop
 * de hooks.json: lo que no cabe se queda para el CI en vez de que Claude Code
 * corte el hook a medias. Las pruebas lo bajan con
 * FRONTEND_STANDARDS_STOP_BUDGET_MS.
 */
export const STOP_BUDGET_MS = 220_000;

/** Lee el JSON que Claude Code manda por stdin. Vacío si no hay. */
export function readInput() {
  try {
    const raw = fs.readFileSync(0, 'utf8');
    return raw.trim() ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

/**
 * Raíz del proyecto que adoptó el estándar: el primer directorio, de la ruta
 * hacia arriba, con `.claude/standard.json`, si ese archivo es de este
 * estándar. Null si no hay ninguno o si el primero es de otro: entonces los
 * hooks no hacen nada.
 */
export function findProjectRoot(start) {
  let dir = path.resolve(start);
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) {
    dir = path.dirname(dir);
  }
  for (;;) {
    if (fs.existsSync(path.join(dir, '.claude', 'standard.json'))) {
      return readStandard(dir) ? dir : null;
    }
    const parent = path.dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

/**
 * `.claude/standard.json` del proyecto, o null si falta, no se lee o es de otro
 * estándar (`estandar` distinto o ausente).
 */
export function readStandard(root) {
  try {
    const standard = JSON.parse(
      fs.readFileSync(path.join(root, '.claude', 'standard.json'), 'utf8'),
    );
    return ESTANDAR && standard?.estandar === ESTANDAR ? standard : null;
  } catch {
    return null;
  }
}

/** Ruta relativa a la raíz, o null si el archivo cae fuera o en node_modules. */
export function relativeInside(root, file) {
  const rel = path.relative(root, path.resolve(file));
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) return null;
  if (rel.split(path.sep).includes('node_modules')) return null;
  return rel;
}

/** Archivo de la sesión donde se anotan los archivos editados. */
export function editedListPath(sessionId) {
  const base =
    process.env.CLAUDE_PLUGIN_DATA ||
    path.join(os.tmpdir(), 'frontend-standards');
  const safe = String(sessionId || 'sin-sesion').replace(/[^\w.-]/g, '-');
  return path.join(base, 'edited', `${safe}.tsv`);
}

export function appendEdited(listPath, root, rel) {
  fs.mkdirSync(path.dirname(listPath), { recursive: true });
  fs.appendFileSync(listPath, `${root}\t${rel}\n`);
}

/** Mapa raíz → rutas relativas, sin repetidos y sólo de archivos que existen. */
export function readEdited(listPath) {
  const byRoot = new Map();
  if (!fs.existsSync(listPath)) return byRoot;
  for (const line of fs.readFileSync(listPath, 'utf8').split('\n')) {
    const [root, rel] = line.split('\t');
    if (!root || !rel || !fs.existsSync(path.join(root, rel))) continue;
    if (!byRoot.has(root)) byRoot.set(root, new Set());
    byRoot.get(root).add(rel);
  }
  return byRoot;
}

/** Borra las listas de sesiones viejas para que no se acumulen. */
export function pruneOldLists(listPath, maxAgeDays = 7) {
  const dir = path.dirname(listPath);
  if (!fs.existsSync(dir)) return;
  const limit = Date.now() - maxAgeDays * 24 * 60 * 60 * 1000;
  for (const name of fs.readdirSync(dir)) {
    const file = path.join(dir, name);
    try {
      if (fs.statSync(file).mtimeMs < limit) fs.rmSync(file, { force: true });
    } catch {
      // Otra sesión pudo borrarlo antes: no importa.
    }
  }
}

/**
 * Script de un binario instalado en el proyecto, leído del campo `bin` de su
 * package.json. Se corre con el Node actual: en Windows los `.cmd` de
 * node_modules/.bin no se pueden lanzar sin shell.
 */
export function resolveBin(root, pkg, binName = pkg) {
  const pkgDir = path.join(root, 'node_modules', pkg);
  try {
    const manifest = JSON.parse(
      fs.readFileSync(path.join(pkgDir, 'package.json'), 'utf8'),
    );
    const rel =
      typeof manifest.bin === 'string' ? manifest.bin : manifest.bin?.[binName];
    if (!rel) return null;
    const file = path.join(pkgDir, rel);
    return fs.existsSync(file) ? file : null;
  } catch {
    return null;
  }
}

const CONFIG_FILES = {
  eslint: /^eslint\.config\.[cm]?[jt]s$/,
  oxlint: /^(?:\.oxlintrc\.jsonc?|oxlint\.config\.[cm]?[jt]s)$/,
  stylelint:
    /^(?:stylelint\.config\.[cm]?js|\.stylelintrc(?:\.(?:json|ya?ml|[cm]?js))?)$/,
};

/**
 * ¿El proyecto configura la herramienta? Sin configuración, ESLint y Stylelint
 * fallan siempre, y el Stop bloquearía cada respuesta por algo que no se
 * arregla editando código. oxlint sí corre sin ella, pero entonces no es el
 * linter que el proyecto eligió.
 */
export function hasConfig(root, tool) {
  if (fs.readdirSync(root).some((name) => CONFIG_FILES[tool].test(name)))
    return true;
  try {
    const manifest = JSON.parse(
      fs.readFileSync(path.join(root, 'package.json'), 'utf8'),
    );
    return tool === 'stylelint' && Boolean(manifest.stylelint);
  } catch {
    return false;
  }
}

/** ¿El package.json del proyecto tiene ese script? */
export function hasScript(root, name) {
  try {
    const manifest = JSON.parse(
      fs.readFileSync(path.join(root, 'package.json'), 'utf8'),
    );
    return Boolean(manifest.scripts?.[name]);
  } catch {
    return false;
  }
}

const MAX_BUFFER = 32 * 1024 * 1024;

/** Corre un script de Node en la raíz del proyecto; `input` va a su stdin. */
export function runNode(script, args, cwd, timeoutMs, input) {
  return spawnSync(process.execPath, [script, ...args], {
    cwd,
    encoding: 'utf8',
    timeout: timeoutMs,
    maxBuffer: MAX_BUFFER,
    input,
  });
}

/**
 * El archivo como está en `HEAD`, o null si no se puede leer: sin git, sin
 * commits o con el archivo nuevo. La raíz del proyecto puede ser una carpeta
 * dentro del repo: `./` hace la ruta relativa a ella.
 */
export function headVersion(root, rel, timeoutMs) {
  const result = spawnSync(
    'git',
    ['show', `HEAD:./${rel.split(path.sep).join('/')}`],
    { cwd: root, encoding: 'utf8', timeout: timeoutMs, maxBuffer: MAX_BUFFER },
  );
  return result.status === 0 ? result.stdout : null;
}

export function outputOf(result) {
  return `${result.stdout || ''}${result.stderr || ''}`.trim();
}
