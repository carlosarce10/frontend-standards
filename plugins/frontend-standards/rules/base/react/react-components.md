---
# conjunto: react · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/*.{tsx,jsx}'
---

# Componentes React

- **Un componente exportado por archivo**, con export con nombre y el archivo
  llamado como él (`OrderCard.tsx`). Un auxiliar que sólo usa ese componente
  puede vivir en el mismo archivo sin exportarse. `export default` sólo donde
  una carga diferida lo exige, con su excepción en la config de oxlint.
- **Un archivo de componente sólo exporta componentes**: los hooks, los helpers
  y las constantes que no son primitivas van a su propio archivo, o Fast
  Refresh recarga la página entera. Lo revisa oxlint.
- **Props con `interface <Nombre>Props`.** Un componente que envuelve un
  elemento nativo extiende sus props (`ComponentProps<'button'>` o
  `ButtonHTMLAttributes<HTMLButtonElement>`) y pasa el resto con `...props`:
  así recibe `aria-*`, `disabled` y los eventos sin declararlos uno a uno.
- **`ref` es una prop más.** Nunca `forwardRef`; oxlint lo rechaza.
- **El render es puro**: con las mismas props y el mismo estado, el mismo
  resultado. Nada de `Math.random()` ni `Date.now()` al renderizar, nada de
  leer o escribir `ref.current`, y nada de mutar props, estado ni variables de
  fuera. Lo revisan las reglas del React Compiler que trae oxlint.
- **Nunca se define un componente dentro de otro**: se recrea en cada render y
  pierde su estado. Tampoco se llama a un componente como función.
- **Composición antes que configuración**: el contenido entra por `children` o
  por props con nombre (`header`, `actions`), no por una docena de banderas
  `showX`. Dos variantes que comparten poco son dos componentes.
- **La `key` sale del dato** (`order.id`), nunca del índice ni de un valor
  generado al vuelo. Para reiniciar el estado de un subárbol se cambia su
  `key`, no se resetea con un efecto.
- **Sin `style` en línea ni `dangerouslySetInnerHTML`**; oxlint los rechaza.
  El aspecto sale de las clases de la hoja global (`bem.md`). Un valor que
  sólo se conoce al ejecutar (el ancho de una barra de progreso) va como
  variable CSS en `style`, con su excepción y su motivo.
- **Una condición en JSX es booleana**: `{count > 0 && <Badge />}`, nunca
  `{count && <Badge />}`, que pinta un `0`. Ninguna regla de oxlint lo ve.
- **Memoización:** con el React Compiler activo, ni `useMemo`, ni `useCallback`,
  ni `memo` nuevos a mano, y la que ya existe no se quita sin probarlo. Sin el
  compilador, sólo se memoiza lo que va a un componente `memo` o a las
  dependencias de un hook, y después de medirlo.
- Antes de escribir un componente visual, búscalo en `kit.md` y en la carpeta
  de UI del proyecto.
