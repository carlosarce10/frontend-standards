// PostToolUse: en un proyecto que adoptó el estándar, anota el archivo editado
// para el Stop y lo formatea con el Prettier del propio proyecto, salvo que en
// `HEAD` no estuviera formateado (E-33). Fuera de un proyecto adoptado no hace
// nada; sin Prettier instalado, o con `"comprobaciones": { "formato": false }`,
// sólo lo anota.
import fs from 'node:fs';
import {
  appendEdited,
  editedListPath,
  findProjectRoot,
  headVersion,
  outputOf,
  readInput,
  readStandard,
  relativeInside,
  resolveBin,
  runNode,
} from './common.mjs';

// El formateo y su comprobación previa comparten plazo, para caber en el
// `timeout` de hooks.json.
const BUDGET_MS = 25_000;
const GIT_MS = 5_000;
const HEAD_CHECK_MS = 10_000;

const input = readInput();
const file = input.tool_input?.file_path;
if (!file || !fs.existsSync(file)) process.exit(0);

const root = findProjectRoot(file);
const rel = root && relativeInside(root, file);
if (!rel) process.exit(0);

appendEdited(editedListPath(input.session_id), root, rel);

// Un proyecto con su propio formateo al editar apaga éste para no correrlo dos
// veces; el Stop sigue revisando el archivo.
const checks = { formato: true, ...readStandard(root)?.comprobaciones };
if (!checks.formato) process.exit(0);

const prettier = resolveBin(root, 'prettier');
if (!prettier) process.exit(0);

const deadline = Date.now() + BUDGET_MS;

/**
 * ¿El archivo no estaba formateado en `HEAD`? Formatearlo entero por editar
 * una línea metería ese formato en el commit de quien lo toca. Sólo es que sí
 * con la prueba en la mano: Prettier formateó esa versión y salió distinta.
 * Sin git, con el archivo nuevo o si Prettier falla, se formatea como siempre.
 */
function unformattedInHead() {
  const head = headVersion(root, rel, GIT_MS);
  if (head === null) return false;
  const formatted = runNode(
    prettier,
    ['--stdin-filepath', rel],
    root,
    HEAD_CHECK_MS,
    head,
  );
  return formatted.status === 0 && formatted.stdout !== head;
}

// Lo que no se formatea se lee igual: un error de sintaxis conviene corregirlo
// ya. Con `--check`, Prettier sale con 1 si falta formatear y con 2 si no pudo
// leer el archivo.
const skip = unformattedInHead();
const result = runNode(
  prettier,
  [
    skip ? '--check' : '--write',
    '--ignore-unknown',
    '--log-level',
    'warn',
    rel,
  ],
  root,
  Math.max(1_000, deadline - Date.now()),
);
const failed = skip ? result.status === 2 : result.status !== 0;
if (failed && !result.error) {
  // Exit 2 en PostToolUse: Claude ve el mensaje.
  process.stderr.write(
    `Prettier no pudo ${skip ? 'leer' : 'formatear'} ${rel}:\n${outputOf(result).slice(0, 2000)}\n`,
  );
  process.exit(2);
}
process.exit(0);
