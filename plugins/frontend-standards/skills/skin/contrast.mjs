#!/usr/bin/env node
// Contraste WCAG 2.x entre pares de color.
//
//   node contrast.mjs '#0f766e' '#ffffff'          un par: texto y fondo
//   node contrast.mjs --pairs pares.json           varios pares
//
// pares.json: [{ "name": "Acción sobre fondo (claro)", "fg": "#0f766e",
//                "bg": "#ffffff", "min": 4.5 }]
// `min` es 4.5 por defecto (texto normal); 3 para texto grande e iconos.
// Un `fg` con alfa (#rrggbbaa, rgba(…)) se compone sobre `bg`, como lo pinta el
// navegador. Sale con 1 si algún par no llega a su mínimo.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export function parseColor(input) {
  const value = String(input).trim().toLowerCase();
  const hex = value.match(/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/);
  if (hex) {
    let digits = hex[1];
    if (digits.length <= 4) digits = [...digits].map((d) => d + d).join('');
    const n = (i) => parseInt(digits.slice(i, i + 2), 16);
    return {
      r: n(0),
      g: n(2),
      b: n(4),
      a: digits.length === 8 ? n(6) / 255 : 1,
    };
  }
  const fn = value.match(
    /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/,
  );
  if (fn) {
    const alpha =
      fn[4] === undefined
        ? 1
        : fn[4].endsWith('%')
          ? parseFloat(fn[4]) / 100
          : parseFloat(fn[4]);
    return { r: +fn[1], g: +fn[2], b: +fn[3], a: alpha };
  }
  throw new Error(`Color no reconocido: ${input}`);
}

/** El color que se ve al pintar `fg` (con su alfa) sobre `bg` opaco. */
export function composite(fg, bg) {
  const a = fg.a;
  return {
    r: fg.r * a + bg.r * (1 - a),
    g: fg.g * a + bg.g * (1 - a),
    b: fg.b * a + bg.b * (1 - a),
    a: 1,
  };
}

export function luminance({ r, g, b }) {
  const channel = (c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrast(fgInput, bgInput) {
  const bg = parseColor(bgInput);
  if (bg.a < 1) throw new Error(`El fondo tiene que ser opaco: ${bgInput}`);
  const fg = composite(parseColor(fgInput), bg);
  const [hi, lo] = [luminance(fg), luminance(bg)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

export function check(pairs) {
  return pairs.map((pair) => {
    const min = pair.min ?? 4.5;
    const ratio = contrast(pair.fg, pair.bg);
    return {
      ...pair,
      min,
      ratio: Math.round(ratio * 100) / 100,
      ok: ratio >= min,
    };
  });
}

function main(argv) {
  let pairs;
  if (argv[0] === '--pairs') {
    if (!argv[1]) throw new Error('--pairs necesita un archivo JSON.');
    pairs = JSON.parse(fs.readFileSync(path.resolve(argv[1]), 'utf8'));
  } else if (argv.length >= 2) {
    pairs = [
      {
        name: `${argv[0]} sobre ${argv[1]}`,
        fg: argv[0],
        bg: argv[1],
        min: argv[2] ? Number(argv[2]) : 4.5,
      },
    ];
  } else {
    throw new Error(
      "Uso: node contrast.mjs '<texto>' '<fondo>' [mínimo] | --pairs pares.json",
    );
  }
  const results = check(pairs);
  for (const r of results) {
    process.stdout.write(
      `${r.ok ? 'OK   ' : 'FALLA'}  ${r.ratio.toFixed(2)}:1 (mín. ${r.min})  ${r.name ?? `${r.fg} / ${r.bg}`}\n`,
    );
  }
  const failed = results.filter((r) => !r.ok).length;
  process.stdout.write(
    `\n${results.length - failed} de ${results.length} pares llegan a su mínimo.\n`,
  );
  return failed ? 1 : 0;
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    process.exit(main(process.argv.slice(2)));
  } catch (error) {
    process.stderr.write(`${error.message}\n`);
    process.exit(1);
  }
}
