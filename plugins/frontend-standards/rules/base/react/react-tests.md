---
# conjunto: react · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/src/**/*.{test,spec}.{ts,tsx}'
  - '**/src/test/**'
  - '**/src/mocks/**'
---

# Pruebas de React (Vitest, Testing Library y MSW)

Lo común a toda prueba está en `tests.md`; el E2E, en `e2e.md`.

- **Se consulta como lo haría la persona**: `getByRole` con su nombre, después
  `getByLabelText` y `getByText`. Nunca por clase ni por `container`, y
  `data-testid` sólo si no hay otra forma, con el motivo.
- **Siempre a través de `screen`**, y `queryBy*` sólo para afirmar que algo no
  está.
- **Lo que aparece después se espera con `findBy*`**, no con `waitFor` y un
  `getBy*`. Dentro de un `waitFor`, una sola aserción y ningún efecto.
- **Las interacciones van con `userEvent.setup()`**, creado antes de
  renderizar; `fireEvent` sólo para un evento que `user-event` no cubre. Toda
  aserción y todo evento asíncronos llevan `await`.
- **La red la responde MSW**: los handlers del camino feliz en un solo módulo,
  y `server.use()` en la prueba que necesita otro caso. Una petición sin
  handler falla la prueba. Se afirma lo que ve la persona, no que «se hizo la
  petición».
- **Un `QueryClient` nuevo por prueba**, con `retry: false`, dentro de un
  `render` propio con los proveedores de la app.
- **Un componente que usa el router** se monta con `createRoutesStub` o con un
  router en memoria, sin simular sus hooks.
- **`vi.mock` va arriba del archivo** y sólo para lo que la prueba no trata
  (un módulo pesado, el reloj). Si la prueba es sobre unos datos, no se simula
  su hook: se responden con MSW.
- **No se prueban detalles de implementación** (estado interno, clases CSS): se
  prueban lo que el componente promete, la interacción y los estados de carga,
  error y vacío.
- Los matchers de `@testing-library/jest-dom/vitest` se cargan una sola vez,
  en la preparación de Vitest.
