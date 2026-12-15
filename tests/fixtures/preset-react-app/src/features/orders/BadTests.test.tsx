import { expect, test } from 'vitest';

test.only('deja fuera a las demás pruebas', () => {
  expect(1).toBe(1);
});
