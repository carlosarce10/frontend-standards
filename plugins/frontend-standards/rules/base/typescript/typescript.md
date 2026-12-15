---
# conjunto: typescript · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/*.{ts,mts,cts,tsx,vue}'
---

# TypeScript

Lo de cada framework (props, eventos y tipos dentro de un componente) está en
las rules de su conjunto.

- El `tsconfig` lleva `strict` y `verbatimModuleSyntax`: un import que sólo
  trae tipos se escribe `import type`, y el typecheck rechaza el que no.
- Sin `any`; lo rechaza el linter. Uno inevitable lleva su
  `eslint-disable-next-line … -- <motivo>`.
- Lo capturado es `unknown`: `catch (error)`, nunca `catch (error: any)`. Se
  muestra con el traductor de errores del proyecto, y si se relanza, con
  `new Error('…', { cause: error })`, que el linter exige.
- Un error de tipos se investiga antes de callarlo, porque suele ser un bug de
  quien llama. Un cast (`as X`) lleva su motivo en un comentario.
- Un tipo que usan dos archivos va en `types/` del módulo o en los tipos
  compartidos, nunca repetido en línea.
- `npm run typecheck` valida los tipos y el CI lo exige en 0 errores. Un build
  que no pasa por el compilador de tipos (el de Vite solo) no los valida.
