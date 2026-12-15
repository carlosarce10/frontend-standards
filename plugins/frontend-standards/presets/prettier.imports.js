// Orden de imports de frontend-standards, para unir a la configuración de
// Prettier del proyecto: se copian `plugins` e `importOrder`, sin tocar lo demás.
// Si el proyecto no tiene configuración de Prettier, se copia entero como
// `prettier.config.js`. No se llama así aquí: Prettier lo tomaría como la
// configuración de esta carpeta.
//
// Necesita @ianvs/prettier-plugin-sort-imports. En archivos .vue usa además
// @vue/compiler-sfc, que ya llega con vue; sólo un gestor que no eleva
// dependencias (pnpm) pide declararlo.
//
// Paquetes (los de Node primero), después lo que entra por `@/` y después lo
// relativo, sin líneas en blanco entre grupos: así se escribían ya, y separarlos
// casi duplicaba el primer reordenado. Un `@scope/paquete` es un paquete. Dentro de
// las llaves, los nombres en orden y los `type` al final, y une los imports
// repetidos de un mismo archivo; no se configura. Un import sin nombres (`import './main.scss'`) no se mueve y los demás no lo
// cruzan: su orden puede importar.
//
// Al adoptarlo, el primer `prettier --check` falla en cada archivo desordenado:
// el reordenado va en un cambio que sólo toca los imports, antes de cualquier
// otro.

/** @type {import('prettier').Config} */
export default {
  plugins: ['@ianvs/prettier-plugin-sort-imports'],
  importOrder: ['<BUILTIN_MODULES>', '<THIRD_PARTY_MODULES>', '^@/', '^[.]'],
};
