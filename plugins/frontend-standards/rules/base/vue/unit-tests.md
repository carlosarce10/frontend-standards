---
# conjunto: vue · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/tests/unit/**'
  - '**/src/**/*.{spec,test}.{ts,js}'
  - '**/vitest.config.*'
---

# Pruebas unitarias (Vitest)

- La zona horaria va fija en la configuración (`test.env.TZ`), con la de
  `PRODUCT.md`. Así los errores de «hoy» en UTC fallan también en el CI.
- Se prueba la composición real: el componente dentro del contenedor en que
  vive, no sólo el helper aislado.
- La red se simula en su límite, con MSW: un servicio se prueba con su
  cliente HTTP real y las respuestas de MSW, nunca contra la red. Los módulos
  propios no se simulan.
- Las pruebas de una caché de consultas instalan el mismo plugin que la app.
- jsdom no tiene `<canvas>` ni layout: las gráficas y las medidas se prueban en
  el E2E.
