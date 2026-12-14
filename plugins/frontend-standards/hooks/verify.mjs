// Stop: antes de que Claude dé por terminada la respuesta, el linter del
// proyecto (oxlint o ESLint) y Stylelint sin avisos sobre lo que editó en la
// sesión, y `npm run typecheck` si el proyecto tiene ese script y se tocó
// TypeScript o Vue. Si algo falla, Claude sigue y lo corrige. Bloquea una sola
// vez por turno: con `stop_hook_active` deja pasar y guarda la lista para el
// siguiente.
//
// Todo comparte un plazo (STOP_BUDGET_MS). Una comprobación que no cabe o que
// se pasa de su tope no bloquea: se avisa y se queda para el CI.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import {
  ESLINT_FILE,
  OXLINT_FILE,
  STOP_BUDGET_MS,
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

const deadline =
  Date.now() +
  (Number(process.env.FRONTEND_STANDARDS_STOP_BUDGET_MS) || STOP_BUDGET_MS);
const failures = [];
const outOfTime = [];

for (const [root, files] of readEdited(listPath)) {
  check(root, [...files]);
}

const late = outOfTime.length
  ? `Sin tiempo para: ${outOfTime.join(', ')}. Quedan para el CI o para correrlos a mano.`
  : '';

if (!failures.length) {
  fs.rmSync(listPath, { force: true });
  if (late) {
    process.stdout.write(
      `${JSON.stringify({ systemMessage: `frontend-standards: ${late}` })}\n`,
    );
  }
  process.exit(0);
}

process.stderr.write(
  `Antes de terminar, corrige lo que marcan las comprobaciones de los archivos que editaste:\n\n${failures
    .join('\n\n')
    .slice(0, 6000)}\n${late ? `\n${late}\n` : ''}`,
);
process.exit(2);

/**
 * Corre una comprobación con lo que quede del plazo, hasta `capMs`. Anota el
 * fallo, o la comprobación como «sin tiempo» si no cabe o se corta.
 */
function run(label, root, capMs, spawn) {
  const timeout = Math.min(capMs, deadline - Date.now());
  if (timeout < 1_000) {
    outOfTime.push(`${label} (${root})`);
    return;
  }
  const r = spawn(timeout);
  if (r.signal || r.error?.code === 'ETIMEDOUT') {
    outOfTime.push(`${label} (${root})`);
    return;
  }
  if (r.status !== 0 && !r.error) {
    failures.push(`${label} (${root}):\n${outputOf(r)}`);
  }
}

function check(root, files) {
  const standard = readStandard(root);
  if (!standard) return;
  // `comprobaciones` es opcional: sirve para apagar una pieza que en ese
  // proyecto estorba (un typecheck que tarda minutos, o unos hooks propios que
  // ya hacen lo mismo).
  const checks = { lint: true, typecheck: true, ...standard.comprobaciones };

  if (checks.lint) {
    const oxlintFiles = files.filter((f) => OXLINT_FILE.test(f));
    const oxlint = hasConfig(root, 'oxlint') && resolveBin(root, 'oxlint');
    if (oxlintFiles.length && oxlint) {
      // Con oxlint-tsgolint instalado, también las reglas que piden tipos.
      const typeAware = resolveBin(root, 'oxlint-tsgolint', 'tsgolint')
        ? ['--type-aware']
        : [];
      run('oxlint', root, 60_000, (timeout) =>
        runNode(
          oxlint,
          [
            '--deny-warnings',
            '--no-error-on-unmatched-pattern',
            '--format=unix',
            ...typeAware,
            ...oxlintFiles,
          ],
          root,
          timeout,
        ),
      );
    }

    const eslintFiles = files.filter((f) => ESLINT_FILE.test(f));
    const eslint = hasConfig(root, 'eslint') && resolveBin(root, 'eslint');
    if (eslintFiles.length && eslint) {
      run('ESLint', root, 90_000, (timeout) =>
        runNode(
          eslint,
          ['--max-warnings', '0', '--no-warn-ignored', ...eslintFiles],
          root,
          timeout,
        ),
      );
    }

    const styleFiles = files.filter((f) => STYLELINT_FILE.test(f));
    const stylelint =
      hasConfig(root, 'stylelint') && resolveBin(root, 'stylelint');
    if (styleFiles.length && stylelint) {
      run('Stylelint', root, 60_000, (timeout) =>
        runNode(
          stylelint,
          ['--max-warnings', '0', '--allow-empty-input', ...styleFiles],
          root,
          timeout,
        ),
      );
    }
  }

  if (
    checks.typecheck &&
    hasScript(root, 'typecheck') &&
    files.some((f) => TYPED_FILE.test(f))
  ) {
    // Si se queda sin tiempo seguido, se apaga con
    // `"comprobaciones": { "typecheck": false }` y se queda en el CI.
    run('npm run typecheck', root, 150_000, (timeout) =>
      spawnSync('npm', ['run', '--silent', 'typecheck'], {
        cwd: root,
        encoding: 'utf8',
        timeout,
        maxBuffer: 32 * 1024 * 1024,
        shell: process.platform === 'win32',
      }),
    );
  }
}
