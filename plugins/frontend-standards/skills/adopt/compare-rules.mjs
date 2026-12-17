#!/usr/bin/env node
// Una unión con el preset no afloja el lint del proyecto (E-30). Compara las
// reglas que aplican a un archivo antes y después de unir, con la salida de
// `npx eslint --print-config <archivo>`, `npx oxlint --print-config <archivo>`
// o `npx stylelint --print-config <archivo>` guardada en cada momento, y
// lista:
//
//   apagada   estaba encendida y ya no está, o está apagada
//   aviso     bajó de error a aviso
//   opciones  sigue encendida con otras opciones: si afloja o aprieta lo
//             decide la persona (`--print-config` escribe las regex como {})
//
// Una regla nueva o que sube no sale. Un `message` nuevo de Stylelint
// tampoco: no cambia qué se acepta. oxlint no aplica sus `overrides` al
// archivo: cada uno se compara con el de los mismos `files`, y la regla sale
// con esos `files` entre paréntesis. No escribe nada.
//
//   node compare-rules.mjs <antes.json> <ahora.json>
//
// Sale con 1 si alguna regla sale en la lista, con 0 si ninguna y con 2 si
// faltan los archivos.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// ESLint marca su salida con linterOptions y languageOptions, y oxlint con
// categories; Stylelint, con nada de eso.
const isEslint = (config) =>
  'linterOptions' in config || 'languageOptions' in config;
const isOxlint = (config) => 'categories' in config;

// La severidad va primero: un número en ESLint, una palabra en los dos.
const SEVERITY = { off: 0, allow: 0, warn: 1, error: 2, deny: 2 };

function lintRule(value) {
  const [severity, ...options] = Array.isArray(value) ? value : [value];
  const level = SEVERITY[severity] ?? Number(severity ?? 0);
  return { on: level > 0, error: level === 2, options };
}

// En Stylelint, `null` apaga y lo demás es la opción principal (un 0 incluido:
// `selector-max-id: 0`); la severidad va en la secundaria o en defaultSeverity.
function stylelintRule(value, config) {
  if (value === null || value === undefined) return { on: false };
  const [primary, secondary = {}] = Array.isArray(value) ? value : [value];
  if (primary === null) return { on: false };
  const { message, severity, ...rest } = secondary;
  const level = severity ?? config.defaultSeverity ?? 'error';
  return { on: true, error: level === 'error', options: [primary, rest] };
}

// Lo que se afloja de `before` a `now` (dos lectores de reglas) entre `names`.
function changes(names, before, now) {
  const out = [];
  for (const regla of names) {
    const a = before.read(regla);
    if (!a.on) continue;
    const b = now.read(regla);
    let cambio = null;
    if (!b.on) cambio = 'apagada';
    else if (a.error && !b.error) cambio = 'aviso';
    else if (JSON.stringify(a.options) !== JSON.stringify(b.options))
      cambio = 'opciones';
    if (cambio) {
      out.push({
        regla,
        cambio,
        antes: before.raw(regla),
        ahora: now.raw(regla) ?? null,
      });
    }
  }
  return out;
}

const lintReader = (rules = {}) => ({
  read: (name) => lintRule(rules[name]),
  raw: (name) => rules[name],
});

/** Las reglas que se aflojan o cambian de `antes` a `ahora`, en su orden. */
export function compare(antes, ahora) {
  const names = Object.keys(antes.rules ?? {});
  if (!isEslint(antes) && !isOxlint(antes)) {
    const reader = (config) => ({
      read: (name) => stylelintRule(config.rules?.[name], config),
      raw: (name) => config.rules?.[name],
    });
    return changes(names, reader(antes), reader(ahora));
  }
  const out = changes(names, lintReader(antes.rules), lintReader(ahora.rules));
  for (const override of isOxlint(antes) ? (antes.overrides ?? []) : []) {
    const key = JSON.stringify(override.files);
    const match = (ahora.overrides ?? []).find(
      (o) => JSON.stringify(o.files) === key,
    );
    // Sin override con los mismos files, valen las reglas generales.
    const now = lintReader({ ...ahora.rules, ...match?.rules });
    const where = ` (${[override.files].flat().join(', ')})`;
    out.push(
      ...changes(
        Object.keys(override.rules ?? {}),
        lintReader(override.rules),
        now,
      ).map((change) => ({ ...change, regla: change.regla + where })),
    );
  }
  return out;
}

function main() {
  const files = process.argv.slice(2);
  if (files.length !== 2) {
    process.stderr.write(
      'Uso: node compare-rules.mjs <antes.json> <ahora.json>\n',
    );
    process.exit(2);
  }
  const [antes, ahora] = files.map((f) =>
    JSON.parse(fs.readFileSync(f, 'utf8')),
  );
  const list = compare(antes, ahora);
  for (const { regla, cambio, antes: a, ahora: b } of list) {
    process.stdout.write(
      `${cambio.padEnd(9)} ${regla}\n          antes: ${JSON.stringify(a)}\n          ahora: ${JSON.stringify(b)}\n`,
    );
  }
  if (!list.length) process.stdout.write('Ninguna regla se afloja.\n');
  process.exit(list.length ? 1 : 0);
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  main();
}
