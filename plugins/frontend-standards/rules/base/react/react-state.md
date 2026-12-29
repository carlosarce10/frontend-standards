---
# conjunto: react · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/*.{tsx,jsx}'
  - '**/use*.{ts,js}'
---

# Estado

- **Cada dato tiene un solo dueño.** Se busca en este orden, y sólo se sube
  cuando hace falta:
  1. el estado local del componente;
  2. el padre común más cercano, que lo pasa por props;
  3. la URL, para lo que se comparte o sobrevive a recargar (filtros, pestaña,
     página);
  4. la caché de consultas, para lo que viene del servidor (`react-data.md`, si está);
  5. un contexto, para lo que cambia poco y usa media app (sesión, tema).

  No hay store global propio sin una decisión en el registro de decisiones.

- **No se copia en estado lo que ya existe**: ni los datos de una consulta,
  que dejarían de actualizarse, ni las props, salvo un valor inicial explícito
  (`initialValue`, `defaultOpen`). Lo que se calcula a partir de otro estado
  se calcula al renderizar.
- **Un estado con varias fases es una unión**
  (`status: 'idle' | 'saving' | 'error'`), no varios booleanos que pueden
  contradecirse. De una lista se guarda el ID del elemento elegido, no una
  copia del objeto.
- **La URL es el estado de lo que se comparte**: se lee y se escribe con los
  search params del router, sin copiarla a un `useState`. Dos cambios del mismo
  evento van en una sola escritura, porque cada una navega.
- **Contexto con `<Ctx value={…}>`**, nunca `<Ctx.Provider>`, que React va a
  deprecar. Se crea con `createContext<T | null>(null)` y un hook (`useSession`)
  que lanza si falta su proveedor.
- **Cada cambio del `value` de un contexto vuelve a renderizar a todos sus
  consumidores**: un valor que cambia seguido no va en un contexto, y antes de
  crear uno se prueba con props o con `children`.
- **Con React Hook Form, los valores viven en el formulario**
  (`react-forms.md`), no en un `useState` por campo.
