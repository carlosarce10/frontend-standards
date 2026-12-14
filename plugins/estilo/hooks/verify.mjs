// Stop: antes de que Claude dé por terminada la respuesta, ESLint y Stylelint
// sin avisos sobre lo que editó en la sesión, y `npm run typecheck` si el
// proyecto tiene ese script y se tocó TypeScript o Vue. Si algo falla,
// Claude sigue y lo corrige. Bloquea una sola vez por turno: con
// `stop_hook_active` deja pasar y guarda la lista para el siguiente.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import {
  ESLINT_FILE,
  STYLELINT_FILE,
  TYPED_FILE,
  editedListPath,
  hasConfig,
  hasScript,
  outputOf,
  pruneOldLists,
  readEdited,
  readInput,
  readStandard,
  resolveBin,
  runNode,
} from './common.mjs';

const input = readInput();
const listPath = editedListPath(input.session_id);
pruneOldLists(listPath);
if (input.stop_hook_active || !fs.existsSync(listPath)) process.exit(0);

const failures = [];
for (const [root, files] of readEdited(listPath)) {
  failures.push(...check(root, [...files]));
}

if (!failures.length) {
  fs.rmSync(listPath, { force: true });
  process.exit(0);
}

process.stderr.write(
  `Antes de terminar, corrige lo que marcan las comprobaciones de los archivos que editaste:\n\n${failures
    .join('\n\n')
    .slice(0, 6000)}\n`,
);
process.exit(2);

function check(root, files) {
  const standard = readStandard(root);
  if (!standard) return [];
  // `comprobaciones` es opcional: sirve para apagar una pieza que en ese
  // proyecto estorba (un typecheck que tarda minutos, por ejemplo).
  const checks = { lint: true, typecheck: true, ...standard.comprobaciones };
  const found = [];

  if (checks.lint) {
    const eslintFiles = files.filter((f) => ESLINT_FILE.test(f));
    const eslint = hasConfig(root, 'eslint') && resolveBin(root, 'eslint');
    if (eslintFiles.length && eslint) {
      const r = runNode(
        eslint,
        ['--max-warnings', '0', '--no-warn-ignored', ...eslintFiles],
        root,
        90_000,
      );
      if (r.status !== 0 && !r.error)
        found.push(`ESLint (${root}):\n${outputOf(r)}`);
    }

    const styleFiles = files.filter((f) => STYLELINT_FILE.test(f));
    const stylelint =
      hasConfig(root, 'stylelint') && resolveBin(root, 'stylelint');
    if (styleFiles.length && stylelint) {
      const r = runNode(
        stylelint,
        ['--max-warnings', '0', '--allow-empty-input', ...styleFiles],
        root,
        60_000,
      );
      if (r.status !== 0 && !r.error)
        found.push(`Stylelint (${root}):\n${outputOf(r)}`);
    }
  }

  if (
    checks.typecheck &&
    hasScript(root, 'typecheck') &&
    files.some((f) => TYPED_FILE.test(f))
  ) {
    const r = spawnSync('npm', ['run', '--silent', 'typecheck'], {
      cwd: root,
      encoding: 'utf8',
      timeout: 150_000,
      maxBuffer: 32 * 1024 * 1024,
      shell: process.platform === 'win32',
    });
    // Un typecheck que no termina a tiempo no bloquea: si pasa seguido, se apaga
    // con `"comprobaciones": { "typecheck": false }` y se queda en el CI.
    if (r.status !== 0 && !r.error && !r.signal) {
      found.push(`npm run typecheck (${root}):\n${outputOf(r)}`);
    }
  }
  return found;
}
