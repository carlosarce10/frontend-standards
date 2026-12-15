// En las pruebas, la consola y los imports sin nombre están permitidos.
import '@testing-library/jest-dom/vitest';
import { expect, test } from 'vitest';

test('cada caso en orden', async () => {
  for (const delay of [1, 2]) {
    await new Promise((resolve) => setTimeout(resolve, delay));
  }
  console.log('listo');
  expect(true).toBe(true);
});
