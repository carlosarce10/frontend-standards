---
# conjunto: typescript · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/*.{ts,mts,vue}'
---

# TypeScript

## En los componentes

- Siempre `<script setup lang="ts">`.
- Props con `interface Props` (más `withDefaults` si hay valores por defecto) y
  emits con `defineEmits<{ … }>()`. Lo exige ESLint.
- Un tipo que usan otros archivos no se exporta desde un `.vue`, porque
  `vue-tsc` no lo ve como export con nombre: va en un `.ts` al lado
  (`Nombre.types.ts`).

## Tipos y errores

- Sin `any`; lo rechaza ESLint. Uno inevitable lleva su
  `eslint-disable-next-line … -- <motivo>`.
- Lo capturado es `unknown`: `catch (error)`, nunca `catch (error: any)`. Se
  muestra con el traductor de errores del proyecto, y si se relanza, con
  `new Error('…', { cause: error })`, que ESLint exige.
- Un error de tipos se investiga antes de callarlo, porque suele ser un bug de
  quien llama. Un cast (`as X`) lleva su motivo en un comentario.
- Un tipo que usan dos archivos va en `types/` del módulo o en los tipos
  compartidos, nunca repetido en línea.
- `npm run build` no valida tipos; `npm run typecheck` sí, y el CI lo exige en
  0 errores.
