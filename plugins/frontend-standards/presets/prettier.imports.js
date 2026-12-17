// Orden de imports de frontend-standards, para unir a la configuración de
// Prettier del proyecto: se copian `plugins` e `importOrder`, sin tocar lo demás.
// Si el proyecto no tenía configuración de Prettier, se unen al
// `prettier.config.js` que escribió la adopción con `semi`, `singleQuote` y
// `printWidth` del estilo que ya tiene el código (skills/adopt/prettier-style.mjs,
// E-27). No se llama así aquí: Prettier lo tomaría como la configuración de
// esta carpeta.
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
// Al adoptarlo entra en su propio commit, después de pagar la deuda y justo
// antes del formateo (E-29): encendido antes, el hook de formato y el
// pre-commit reordenan cada archivo que toca un commit de deuda. Desde ahí, el
// primer `prettier --check` falla en cada archivo desordenado o con otro
// formato, y el commit siguiente sólo formatea (E-25).

/** @type {import('prettier').Config} */
export default {
  plugins: ['@ianvs/prettier-plugin-sort-imports'],
  importOrder: ['<BUILTIN_MODULES>', '<THIRD_PARTY_MODULES>', '^@/', '^[.]'],
};
