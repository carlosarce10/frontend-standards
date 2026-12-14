---
# conjunto: playwright · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/tests/e2e/**'
  - '**/playwright*.config.*'
---

# E2E (Playwright)

- El smoke recorre cada ruta en los dos temas con la API simulada. Una página
  nueva entra sola.
- La API simulada responde vacío pero con la forma real, tipada con los tipos
  del servicio (`satisfies`). Un endpoint nuevo añade ahí su respuesta.
- Toda petición fuera de `localhost` se aborta como error, para que las pruebas
  no dependan de servicios externos.
- Un error de consola con la respuesta correcta es un bug de la app: se
  reporta, no se esquiva en la prueba.
- `npm run test:e2e` compila antes de probar; `npx playwright test` a secas
  prueba el último build, que puede ser viejo.
- Desde un agente nunca se usan `--ui`, `--headed`, `--debug`, `codegen` ni
  `show-report`, porque bloquean la terminal.
