---
# conjunto: vue · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/*.vue'
---

# Componentes Vue

- Siempre `<script setup>`; nada de Options API en código nuevo. `v-model` con
  `defineModel` y props sin el atajo de array. Lo exige ESLint.
- Con TypeScript, `<script setup lang="ts">` (el preset de ESLint lo exige en
  cada bloque): props con `interface Props` (más `withDefaults` si hay valores
  por defecto) y emits con `defineEmits<{ … }>()`. Un tipo que usan otros
  archivos no se exporta desde un `.vue`, porque `vue-tsc` no lo ve como
  export con nombre: va en un `.ts` al lado (`Nombre.types.ts`). El resto de
  TypeScript está en `typescript.md`.
- Los eventos van en camelCase y con el verbo primero (`selectRow`,
  `toggleMenu`).
- Ningún comentario va antes del elemento raíz del `<template>`, porque vuelve
  el componente un fragmento y deja de heredar atributos. El comentario va
  dentro de la raíz.
- Siempre `<style scoped>`, con BEM sin prefijo; el prefijo sólo para ajustar
  un bloque de la hoja global (`bem.md`). Un estilo que se repite en dos
  componentes sube a la hoja global como bloque `c-`. Un `<style>` de más de 80
  líneas pasa a su propio `.scss` junto al componente
  (`<style scoped lang="scss" src="./Nombre.scss">`). Lo exige ESLint.
- Usa los componentes de la casa de `kit.md` antes de escribir uno nuevo.
- Saltarse una regla de lint exige el motivo a la vista:
  `// eslint-disable-next-line <regla> -- <motivo>`, y en estilos,
  `/* stylelint-disable-next-line <regla> -- <motivo> */`.
