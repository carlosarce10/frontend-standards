// Lo que recomiendan @eslint/js, typescript-eslint y react-hooks y oxlint deja
// fuera de `correctness`: el preset lo enciende una a una (E-42). La de React
// Compiler está en features/orders/BadCompiler.tsx.

// @ts-ignore
export const ignored = 1;

export const list = new Array(1, 2);

export type Empty = {};

export namespace Legacy {
  export const value = 1;
}

const fs = require('node:fs');
export const read = fs.readFileSync;

export function call(fn: Function) {
  return fn();
}

export function kind(n: number) {
  switch (n) {
    case 1:
      const one = 'uno';
      return one;
    case 2:
      n += 1;
    case 3:
      return 'tres';
    default:
      return 'otro';
  }
}

export function check(flag: boolean) {
  if (flag) {
  }
}

export function owns(o: object) {
  return o.hasOwnProperty('x');
}

export const spaces = /a   b/;

export function legacy() {
  var old = 1;
  return old;
}

export function constant() {
  let value = 1;
  return value;
}

export function all() {
  return Array.from(arguments);
}

export function forward(fn: (...a: number[]) => number, args: number[]) {
  return fn.apply(null, args);
}
