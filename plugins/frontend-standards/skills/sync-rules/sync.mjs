#!/usr/bin/env node
// Copia las rules de rules/base del plugin a .claude/rules/ del proyecto, según
// los conjuntos que declara su .claude/standard.json (`reglas`). Sólo si ese
// archivo es de este estándar (`estandar`, igual que en la base). Sin
// --aplicar sólo informa.
//
//   node sync.mjs                         qué cambiaría, en el directorio actual
//   node sync.mjs --aplicar               escribe las nuevas y las actualizadas, y
//                                         sube la versión de standard.json
//   node sync.mjs --aplicar --borrar-sobrantes
//   node sync.mjs --proyecto <dir> --base <dir> --json
//
// De quién es cada rule lo dice su cabecera (`# conjunto: <c>`). Nunca pisa una
// rule de un conjunto que el proyecto no toma de la base (`project` y
// similares): esos son choques, y se listan. Las sobrantes (de un conjunto de la
// base que ya no la trae) sólo se borran con --borrar-sobrantes.
//
// Sale con 1 ante un error de uso o de configuración.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_BASE = path.resolve(HERE, '../../rules/base');

export class SyncError extends Error {}

export function parseArgs(argv) {
  const options = {
    proyecto: process.cwd(),
    base: DEFAULT_BASE,
    aplicar: false,
    borrarSobrantes: false,
    json: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--aplicar') options.aplicar = true;
    else if (arg === '--borrar-sobrantes') options.borrarSobrantes = true;
    else if (arg === '--json') options.json = true;
    else if (arg === '--proyecto' || arg === '--base') {
      const value = argv[++i];
      if (!value) throw new SyncError(`${arg} necesita una ruta.`);
      options[arg.slice(2)] = path.resolve(value);
    } else throw new SyncError(`Opción desconocida: ${arg}`);
  }
  return options;
}

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const markdown = (dir) =>
  fs.existsSync(dir)
    ? fs
        .readdirSync(dir)
        .filter((f) => f.endsWith('.md'))
        .sort()
    : [];

/** El conjunto que declara la cabecera de una rule, o null. */
export const conjuntoDe = (text) =>
  text.match(/^# conjunto: *([\w-]+)/m)?.[1] ?? null;

export function plan({ proyecto, base }) {
  const standardFile = path.join(proyecto, '.claude', 'standard.json');
  if (!fs.existsSync(standardFile)) {
    throw new SyncError(
      `${proyecto} no tiene .claude/standard.json: no sigue el estándar (usa /frontend-standards:adopt).`,
    );
  }
  const standard = readJson(standardFile);
  const baseStandard = readJson(path.join(base, 'standard.json'));
  // Otros estándares usan el mismo archivo: sin la marca, no se toca nada.
  if (!baseStandard.estandar || standard.estandar !== baseStandard.estandar) {
    throw new SyncError(
      standard.estandar
        ? `.claude/standard.json es del estándar «${standard.estandar}», no de «${baseStandard.estandar}»: no se sincroniza.`
        : `.claude/standard.json no dice de qué estándar es: no se sincroniza. Si el proyecto adoptó ${baseStandard.estandar}, añade "estandar": "${baseStandard.estandar}".`,
    );
  }
  const disponibles = Object.keys(baseStandard.conjuntos ?? {});
  const reglas = standard.reglas;
  if (!Array.isArray(reglas) || !reglas.length) {
    throw new SyncError(
      '`reglas` de .claude/standard.json tiene que ser una lista con al menos un conjunto.',
    );
  }
  const desconocidos = reglas.filter((c) => !disponibles.includes(c));
  if (desconocidos.length) {
    throw new SyncError(
      `Conjuntos que la base no tiene: ${desconocidos.join(', ')}. Disponibles: ${disponibles.join(', ')}.`,
    );
  }

  const rulesDir = path.join(proyecto, '.claude', 'rules');
  const result = {
    proyecto,
    standardFile,
    standard,
    versionProyecto: standard.version ?? null,
    versionBase: baseStandard.version,
    nuevas: [],
    actualizadas: [],
    iguales: [],
    choques: [],
    sobrantes: [],
    contenido: new Map(),
  };

  const deLaBase = new Set();
  for (const conjunto of reglas) {
    for (const file of markdown(path.join(base, conjunto))) {
      deLaBase.add(file);
      const nuevo = fs.readFileSync(path.join(base, conjunto, file), 'utf8');
      result.contenido.set(file, nuevo);
      const destino = path.join(rulesDir, file);
      if (!fs.existsSync(destino)) {
        result.nuevas.push(file);
        continue;
      }
      const actual = fs.readFileSync(destino, 'utf8');
      const suyo = conjuntoDe(actual);
      if (!reglas.includes(suyo)) {
        result.choques.push({ file, conjunto: suyo });
      } else if (actual === nuevo) {
        result.iguales.push(file);
      } else {
        result.actualizadas.push(file);
      }
    }
  }

  // Dónde está hoy cada rule de la base, para reconocer la que cambió de
  // conjunto.
  const conjuntoActual = new Map(
    disponibles.flatMap((c) =>
      markdown(path.join(base, c)).map((file) => [file, c]),
    ),
  );
  for (const file of markdown(rulesDir)) {
    if (deLaBase.has(file)) continue;
    const suyo = conjuntoDe(fs.readFileSync(path.join(rulesDir, file), 'utf8'));
    // De un conjunto de la base, lo declare hoy el proyecto o no: la base ya no
    // se la da. Las del proyecto (`project` u otro) no son sobrantes.
    if (suyo && disponibles.includes(suyo)) {
      const ahora = conjuntoActual.get(file);
      result.sobrantes.push({
        file,
        conjunto: suyo,
        ...(ahora && ahora !== suyo ? { ahora } : {}),
      });
    }
  }
  return result;
}

export function apply(result, { borrarSobrantes = false } = {}) {
  const rulesDir = path.join(result.proyecto, '.claude', 'rules');
  fs.mkdirSync(rulesDir, { recursive: true });
  const escritas = [...result.nuevas, ...result.actualizadas];
  for (const file of escritas) {
    fs.writeFileSync(path.join(rulesDir, file), result.contenido.get(file));
  }
  const borradas = [];
  if (borrarSobrantes) {
    for (const { file } of result.sobrantes) {
      fs.rmSync(path.join(rulesDir, file), { force: true });
      borradas.push(file);
    }
  }
  if (result.standard.version !== result.versionBase) {
    result.standard.version = result.versionBase;
    fs.writeFileSync(
      result.standardFile,
      `${JSON.stringify(result.standard, null, 2)}\n`,
    );
  }
  return { escritas, borradas };
}

function report(result, applied) {
  const lines = [
    `Estándar del proyecto ${result.versionProyecto ?? '(sin versión)'} · base ${result.versionBase}` +
      (applied ? ' · aplicado' : ' · sin aplicar (usa --aplicar)'),
  ];
  const section = (title, items) => {
    if (items.length) {
      lines.push(`${title} (${items.length}): ${items.join(', ')}`);
    }
  };
  section('Nuevas', result.nuevas);
  section('Actualizadas', result.actualizadas);
  section('Iguales', result.iguales);
  section(
    'Choques, sin tocar',
    result.choques.map(
      (c) =>
        `${c.file} (en el proyecto es de «${c.conjunto ?? 'sin conjunto'}»)`,
    ),
  );
  section(
    applied?.borradas.length ? 'Sobrantes, borradas' : 'Sobrantes, sin borrar',
    result.sobrantes.map((s) =>
      s.ahora
        ? `${s.file} (era de «${s.conjunto}» y ahora es de «${s.ahora}»: si el proyecto lo usa, añádelo a \`reglas\`)`
        : `${s.file} (${s.conjunto})`,
    ),
  );
  return lines.join('\n');
}

function main() {
  try {
    const options = parseArgs(process.argv.slice(2));
    const result = plan(options);
    const applied = options.aplicar ? apply(result, options) : null;
    if (options.json) {
      const { contenido, standard, ...plain } = result;
      process.stdout.write(
        `${JSON.stringify({ ...plain, applied }, null, 2)}\n`,
      );
    } else {
      process.stdout.write(`${report(result, applied)}\n`);
    }
  } catch (error) {
    if (!(error instanceof SyncError) && !(error instanceof SyntaxError)) {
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
