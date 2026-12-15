#!/usr/bin/env node
// Para un proyecto sin configuración de Prettier: elige `semi`, `singleQuote` y
// `printWidth` (80, 100 o 120) por el estilo que ya tiene, la combinación con
// la que Prettier cambiaría menos archivos. Revisa los mismos que
// `prettier --check .` (sin lo de `.gitignore` y `.prettierignore`), con el
// Prettier del proyecto, que tiene que estar instalado. Parte de lo que
// Prettier ya resuelve solo, como `.editorconfig`. No escribe nada.
//
//   node prettier-style.mjs                     el directorio actual
//   node prettier-style.mjs --proyecto <dir>
//
// Sale con 1 si el proyecto no tiene Prettier instalado.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

export class StyleError extends Error {}

// Con empate gana la primera: la de Prettier por defecto.
const CANDIDATOS = [80, 100, 120].flatMap((printWidth) =>
  [true, false].flatMap((semi) =>
    [false, true].map((singleQuote) => ({ printWidth, semi, singleQuote })),
  ),
);

// Lo que Prettier tampoco recorre.
const SKIP = new Set(['node_modules', '.git', '.svn', '.hg', '.jj', '.sl']);

async function loadPrettier(proyecto) {
  let entry;
  try {
    entry = createRequire(path.join(proyecto, 'package.json')).resolve(
      'prettier',
    );
  } catch {
    throw new StyleError(
      `${proyecto} no tiene Prettier instalado: instálalo antes.`,
    );
  }
  const mod = await import(pathToFileURL(entry).href);
  return mod.default ?? mod;
}

function* walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (entry.isFile()) yield full;
  }
}

export async function prettierStyle({ proyecto = process.cwd() } = {}) {
  const prettier = await loadPrettier(proyecto);
  const ignorePath = ['.gitignore', '.prettierignore'].map((f) =>
    path.join(proyecto, f),
  );
  const cambian = CANDIDATOS.map(() => 0);
  let archivos = 0;
  const sinLeer = [];
  for (const file of walk(proyecto)) {
    const info = await prettier.getFileInfo(file, { ignorePath });
    if (info.ignored || !info.inferredParser) continue;
    const text = fs.readFileSync(file, 'utf8');
    const base =
      (await prettier.resolveConfig(file, { editorconfig: true })) ?? {};
    try {
      const results = [];
      for (const style of CANDIDATOS) {
        results.push(
          await prettier.check(text, { ...base, ...style, filepath: file }),
        );
      }
      results.forEach((ok, i) => {
        if (!ok) cambian[i]++;
      });
      archivos++;
    } catch {
      // Prettier no lo lee: falla igual con cualquier estilo.
      sinLeer.push(path.relative(proyecto, file));
    }
  }
  const best = cambian.indexOf(Math.min(...cambian));
  return {
    ...CANDIDATOS[best],
    archivos,
    cambian: cambian[best],
    candidatos: CANDIDATOS.map((style, i) => ({
      ...style,
      cambian: cambian[i],
    })),
    sinLeer,
  };
}

async function main() {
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
    const result = await prettierStyle({ proyecto });
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  } catch (error) {
    if (!(error instanceof StyleError)) throw error;
    process.stderr.write(`${error.message}\n`);
    process.exit(1);
  }
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  await main();
}
