// PostToolUse: en un proyecto que adoptó el estándar, anota el archivo editado
// para el Stop y lo formatea con el Prettier del propio proyecto. Fuera de un
// proyecto adoptado no hace nada; sin Prettier instalado, o con
// `"comprobaciones": { "formato": false }`, sólo lo anota.
import fs from 'node:fs';
import {
  appendEdited,
  editedListPath,
  findProjectRoot,
  outputOf,
  readInput,
  readStandard,
  relativeInside,
  resolveBin,
  runNode,
} from './common.mjs';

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

const result = runNode(
  prettier,
  ['--write', '--ignore-unknown', '--log-level', 'warn', rel],
  root,
  25_000,
);
if (result.status !== 0 && !result.error) {
  // Exit 2 en PostToolUse: Claude ve el mensaje. Prettier sólo falla así ante
  // un error de sintaxis, que conviene corregir ya.
  process.stderr.write(
    `Prettier no pudo formatear ${rel}:\n${outputOf(result).slice(0, 2000)}\n`,
  );
  process.exit(2);
}
process.exit(0);
