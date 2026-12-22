#!/usr/bin/env node
// Para pasar a oxlint un proyecto que lintea con ESLint (E-41): de las reglas
// que su ESLint enciende en cada archivo, cuáles cubre ya la configuración de
// oxlint, cuáles tienen par en oxlint pero esa configuración no enciende, y
// cuáles no tienen par. Lee la configuración resuelta con el ESLint del
// proyecto y la de oxlint con eslint-plugin-oxlint, que tiene que estar
// instalado en la versión de oxlint (es su peer). Las reglas que piden tipos
// cuentan como cubiertas: el lint del stack corre con `--type-aware`. No
// escribe nada. Lo que no ve: si una regla cubierta lleva en oxlint opciones
// más laxas que en ESLint, y las reglas `nursery` de oxlint, que el plugin no
// conoce y salen en `sinPar`.
//
//   node eslint-coverage.mjs <archivo>...
//   node eslint-coverage.mjs --proyecto <dir> --oxlint <config> <archivo>...
//
// Da en JSON `cubiertas` (cuántas) y, con su severidad y sus opciones en
// ESLint, `conPar` y `sinPar`, la unión de los archivos. Sale con 1 si queda
// alguna en `conPar` o en `sinPar`, con 0 si ninguna y con 2 si falta algo.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

export class CoverageError extends Error {}

async function load(proyecto, name, missing) {
  let entry;
  try {
    entry = createRequire(path.join(proyecto, 'package.json')).resolve(name);
  } catch {
    throw new CoverageError(`${proyecto} no tiene ${name}: ${missing}`);
  }
  return import(pathToFileURL(entry).href);
}

// ESLint da la severidad como número o como palabra.
const LEVEL = { off: 0, warn: 1, error: 2 };
const SEVERITY = ['off', 'warn', 'error'];
const levelOf = (value) => {
  const severity = Array.isArray(value) ? value[0] : value;
  return typeof severity === 'number' ? severity : (LEVEL[severity] ?? 0);
};
const enabled = (config) =>
  Object.entries(config?.rules ?? {}).filter(([, value]) => levelOf(value) > 0);
// Como se escribiría en la configuración: la severidad en palabra y las
// opciones como datos sueltos (ESLint las da con prototipos propios).
const asWritten = (value) =>
  JSON.parse(
    JSON.stringify([
      SEVERITY[levelOf(value)],
      ...(Array.isArray(value) ? value.slice(1) : []),
    ]),
  );
const sorted = (rules) =>
  Object.fromEntries(
    Object.entries(rules).sort(([a], [b]) => a.localeCompare(b)),
  );

export async function coverage({
  proyecto = process.cwd(),
  oxlint = '.oxlintrc.json',
  archivos = [],
} = {}) {
  if (!archivos.length) {
    throw new CoverageError(
      'Faltan los archivos: uno de cada tipo (un componente, un .ts, una prueba y una configuración).',
    );
  }
  const oxlintFile = path.resolve(proyecto, oxlint);
  if (!fs.existsSync(oxlintFile)) {
    throw new CoverageError(`No encuentro ${oxlintFile}.`);
  }
  // Sólo la configuración plana de ESLint 9: la de ESLint 8 (`.eslintrc.*`)
  // se resuelve de otra forma y no se ha medido.
  const files = fs.readdirSync(proyecto);
  if (!files.some((f) => /^eslint\.config\.[cm]?[jt]s$/.test(f))) {
    const legacy = files.find((f) => /^\.eslintrc(?:\.\w+)?$/.test(f));
    throw new CoverageError(
      legacy
        ? `${proyecto} tiene ${legacy}, la configuración de ESLint 8: este script lee la de ESLint 9 (eslint.config.*).`
        : `No encuentro eslint.config.* en ${proyecto}.`,
    );
  }
  const { ESLint } = await load(proyecto, 'eslint', 'no lintea con ESLint.');
  if (Number.parseInt(ESLint.version, 10) < 9) {
    throw new CoverageError(
      `El ESLint del proyecto es el ${ESLint.version}: este script pide ESLint 9 o posterior.`,
    );
  }
  const plugin = (
    await load(
      proyecto,
      'eslint-plugin-oxlint',
      'instálalo con `npm install --no-save` en la versión de oxlint.',
    )
  ).default;
  const base = new ESLint({ cwd: proyecto });
  // Lo que apaga la configuración de oxlint, y lo que apagaría oxlint entero.
  const withConfig = new ESLint({
    cwd: proyecto,
    overrideConfig: plugin.buildFromOxlintConfigFile(oxlintFile, {
      typeAware: true,
    }),
  });
  const withAll = new ESLint({
    cwd: proyecto,
    overrideConfig: plugin.configs['flat/all'],
  });

  const on = new Set();
  const conPar = {};
  const sinPar = {};
  // Un error de ESLint al leer su configuración (un plugin que falta, un
  // archivo que no carga) sale como el resto: con su mensaje y sin la pila.
  const configFor = async (eslint, archivo, file) => {
    try {
      return await eslint.calculateConfigForFile(file);
    } catch (error) {
      throw new CoverageError(
        `ESLint no pudo resolver la configuración de ${archivo}: ${error.message}`,
      );
    }
  };
  for (const archivo of archivos) {
    const file = path.resolve(proyecto, archivo);
    const before = await configFor(base, archivo, file);
    if (!before) {
      throw new CoverageError(`ESLint no revisa ${archivo}: elige otro.`);
    }
    const left = new Set(
      enabled(await configFor(withConfig, archivo, file)).map(([r]) => r),
    );
    const leftAll = new Set(
      enabled(await configFor(withAll, archivo, file)).map(([r]) => r),
    );
    for (const [regla, value] of enabled(before)) {
      on.add(regla);
      if (!left.has(regla)) continue;
      if (leftAll.has(regla)) sinPar[regla] ??= asWritten(value);
      else conPar[regla] ??= asWritten(value);
    }
  }
  return {
    archivos,
    cubiertas: [...on].filter((r) => !(r in conPar) && !(r in sinPar)).length,
    conPar: sorted(conPar),
    sinPar: sorted(sinPar),
  };
}

async function main() {
  const args = process.argv.slice(2);
  const options = { proyecto: process.cwd(), archivos: [] };
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--proyecto' && args[i + 1]) {
      options.proyecto = path.resolve(args[++i]);
    } else if (args[i] === '--oxlint' && args[i + 1]) {
      options.oxlint = args[++i];
    } else if (args[i].startsWith('--')) {
      process.stderr.write(`Opción desconocida: ${args[i]}\n`);
      process.exit(2);
    } else {
      options.archivos.push(args[i]);
    }
  }
  try {
    const result = await coverage(options);
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    const left =
      Object.keys(result.conPar).length + Object.keys(result.sinPar).length;
    process.exit(left ? 1 : 0);
  } catch (error) {
    if (!(error instanceof CoverageError)) throw error;
    process.stderr.write(`${error.message}\n`);
    process.exit(2);
  }
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  await main();
}
