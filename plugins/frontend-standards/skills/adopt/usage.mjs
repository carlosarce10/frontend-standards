// Qué usa de verdad un proyecto, leyendo su código: formularios, datos que se
// piden y si tiene un backend propio. De ahí salen los conjuntos `forms`,
// `react-forms` y `react-data`, y los bloques `{{si …}}` de AGENTS.md (E-47).
// Una librería instalada y sin uso no cuenta: se avisa. No escribe nada.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const SOURCE = /\.(?:[cm]?[jt]sx?|vue|svelte)$/;
// Ni pruebas, ni datos simulados, ni configuración: no son lo que usa la app.
const NOT_APP =
  /(?:^|\/)(?:node_modules|dist|build|coverage|public|tests?|__tests__|mocks|e2e|scripts|\.[^/]+)\/|\.(?:test|spec|stories|config)\.|\.d\.[cm]?ts$/;
const MAX_EVIDENCE = 3;

// Antes de `<`, nada de un nombre: `useState<Form>` es un tipo, no un campo.
const FORMULARIOS = [
  /(?<![\w$])<(?:form|textarea|v-form|v-text-field|v-textarea|v-autocomplete|TextField|SearchField|DateField|NumberField)\b/,
  // Un interruptor o un control segmentado no es un formulario.
  /(?<![\w$])<input\b(?![^>]*type=["'](?:radio|checkbox|range|hidden|button|submit)["'])/,
  /\buse(?:Form|FormContext|FieldArray)\s*[(<]/,
];
const DATOS = [
  /(?<![\w$.])(?:(?:window|globalThis)\.)?fetch\s*\(/,
  /\bnew (?:XMLHttpRequest|WebSocket|EventSource)\b/,
  /\bfrom ['"](?:axios|ky|ofetch|swr|graphql-request|@apollo\/client|@tanstack\/(?:react|vue)-query|@pinia\/colada|@supabase\/supabase-js|firebase\/[\w-]+)(?:\/[\w-]+)?['"]/,
];

// Las librerías de cada cosa, para avisar si están instaladas y sin uso.
const LIBRERIAS = {
  formularios: ['react-hook-form', 'formik', 'vee-validate'],
  datos: ['@tanstack/react-query', '@pinia/colada', 'axios', 'swr'],
};

const SERVER_DEPS = [
  'express',
  'fastify',
  'koa',
  'hono',
  '@nestjs/core',
  '@hapi/hapi',
];
const SERVER_DIRS = ['backend', 'back', 'server', 'api', 'apps/api'];
const SERVER_MANIFESTS = [
  'package.json',
  'requirements.txt',
  'pyproject.toml',
  'go.mod',
  'Cargo.toml',
  'composer.json',
  'Gemfile',
  'pom.xml',
  'build.gradle',
  'build.gradle.kts',
];

const gitOut = (cwd, ...args) => {
  const r = spawnSync('git', args, {
    cwd,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
  return r.status === 0 ? r.stdout : null;
};

function walk(dir, rel = '') {
  return fs
    .readdirSync(path.join(dir, rel), { withFileTypes: true })
    .flatMap((e) => {
      const next = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) {
        return NOT_APP.test(`${next}/`) ? [] : walk(dir, next);
      }
      return e.isFile() ? [next] : [];
    });
}

/** El código de la app: lo que git no ignora o, sin git, lo que hay en disco. */
function sources(proyecto) {
  const listed = gitOut(
    proyecto,
    'ls-files',
    '-z',
    '--cached',
    '--others',
    '--exclude-standard',
  );
  const files = listed === null ? walk(proyecto) : listed.split('\0');
  return files.filter(
    (f) =>
      SOURCE.test(f) &&
      !NOT_APP.test(f) &&
      // El servidor de un monorepo pide datos, pero no es la app.
      !SERVER_DIRS.some((d) => f.startsWith(`${d}/`)) &&
      fs.existsSync(path.join(proyecto, f)),
  );
}

// Un ejemplo en un comentario no es uso. `://` no abre comentario.
const withoutComments = (text) =>
  text
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/(^|[^:])\/\/.*$/gm, '$1');

/** Lo que dice que hay un backend en el repo, o null. */
function serverIn(proyecto, deps) {
  const dep = SERVER_DEPS.find((d) => deps.has(d));
  if (dep) return `${dep} en package.json`;
  const root = gitOut(proyecto, 'rev-parse', '--show-toplevel')?.trim();
  for (const base of new Set([proyecto, root ?? proyecto])) {
    for (const dir of SERVER_DIRS) {
      const full = path.join(base, dir);
      if (path.resolve(full) === path.resolve(proyecto)) continue;
      const manifest = SERVER_MANIFESTS.find((m) =>
        fs.existsSync(path.join(full, m)),
      );
      if (manifest) return `${dir}/${manifest}`;
    }
  }
  return null;
}

/**
 * `usa`: `formularios` y `datos` son true o false. `backend` es true si está en
 * el repo, false si la app no pide datos, y null si los pide y no se ve de
 * dónde: puede ser una API del equipo, una ajena o archivos estáticos, y eso
 * lo sabe la persona. `finDeLineaWindows`, si git convierte LF en CRLF aquí.
 */
export function usage(proyecto, deps) {
  const evidencia = { formularios: [], datos: [], backend: [] };
  for (const file of sources(proyecto)) {
    const text = withoutComments(
      fs.readFileSync(path.join(proyecto, file), 'utf8'),
    );
    if (FORMULARIOS.some((re) => re.test(text)))
      evidencia.formularios.push(file);
    if (DATOS.some((re) => re.test(text))) evidencia.datos.push(file);
  }
  const server = serverIn(proyecto, deps);
  if (server) evidencia.backend.push(server);
  const usa = {
    formularios: evidencia.formularios.length > 0,
    datos: evidencia.datos.length > 0,
    backend: server ? true : evidencia.datos.length ? null : false,
    finDeLineaWindows:
      gitOut(proyecto, 'config', '--get', 'core.autocrlf')?.trim() === 'true',
  };
  const avisos = [];
  for (const [que, libs] of Object.entries(LIBRERIAS)) {
    const installed = libs.filter((d) => deps.has(d));
    if (usa[que] || !installed.length) continue;
    avisos.push(
      `${installed.join(', ')}: instalado, pero el código no tiene ${que}, así que sus rules no van. Si van a llegar pronto, pregunta si se añaden ya (E-47).`,
    );
  }
  if (usa.backend === null) {
    avisos.push(
      `La app pide datos (${evidencia.datos[0]}) y no veo un backend en el repo: pregunta si es una API del equipo, una ajena o archivos estáticos. Sólo la primera cuenta como backend (paso 6, E-47).`,
    );
  }
  for (const key of Object.keys(evidencia)) {
    evidencia[key] = evidencia[key].slice(0, MAX_EVIDENCE);
  }
  return { usa, evidencia, avisos };
}
