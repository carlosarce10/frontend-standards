---
# conjunto: common · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/*.{spec,test}.{ts,tsx,js,mjs}'
  - '**/tests/**'
---

# Pruebas

- **Si `docs/TESTING.md` dice otra cosa que una rule, manda él**: es la
  estrategia de pruebas del proyecto. Léelo antes de escribir, cambiar o
  borrar pruebas.
- Un bug arreglado lleva una prueba que lo reproduce y que falla sin el
  arreglo. Compruébalo de verdad: quita el arreglo, corre la prueba y vuelve a
  ponerlo.
- Una regla nueva (de cálculo, de permiso, de tono de un estado) lleva su
  prueba.
- Las pruebas no tocan la red ni dependen de la hora real: se fijan el reloj y
  la zona horaria.
- Desde un agente nunca se usa un modo interactivo (watch, UI, debug), porque
  bloquea la terminal.
- Una prueba que pasa al reintentar es un fallo intermitente: va a
  `docs/ISSUES.md`, y no se le suben los reintentos.
