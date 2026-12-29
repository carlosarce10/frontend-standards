---
# conjunto: react-data · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/api/**'
  - '**/{queries,services}/**'
  - '**/*{Query,Queries}.{ts,tsx}'
  - '**/use*.{ts,tsx}'
  - '**/*{Page,View}*.{tsx,jsx}'
---

# Datos del servidor (TanStack Query)

Lo que ve la persona mientras carga, si falla o si no hay datos está en
`states.md`; aquí, cómo se piden.

- **Un solo cliente HTTP**, con la URL base, la sesión y los errores: una
  respuesta que no es OK lanza un error tipado con su código y su estado HTTP.
  Ningún componente llama a `fetch`.
- **Un archivo por recurso** en la carpeta de consultas, con sus
  `queryOptions`: la key y la función juntas en una sola definición, que usan
  el hook, la invalidación y la carga imperativa.

  ```ts
  export const ordersQuery = (status: Status) =>
    queryOptions({
      queryKey: ['orders', 'list', status],
      queryFn: () => getOrders(status),
    });
  export const useOrders = (status: Status) => useQuery(ordersQuery(status));
  ```

- **La key va de lo general a lo particular** e incluye toda variable que usa
  la función. Se invalida por prefijo (`['orders']`).
- **Tras una mutación se invalida lo que cambió**, devolviendo la promesa en el
  `onSuccess` de `useMutation`, para que siga pendiente hasta que la pantalla
  tenga el dato nuevo. Lo imprescindible va en los callbacks de `useMutation`;
  el aviso y la navegación, en los de `mutate()`, que no corren si el
  componente se desmonta.
- **La carga imperativa es `queryClient.query(options)`**: `fetchQuery`,
  `prefetchQuery` y `ensureQueryData` están deprecados.
- **La función nunca devuelve `undefined`** y lanza si la respuesta no sirve.
  Su tipo sale del contrato de la API o se declara en la función; a
  `useQuery` no se le pasan genéricos a mano.
- **Se reintentan sólo la red y los 5xx**: un 4xx es definitivo. Se configura
  una vez en el `QueryClient`, que se crea una sola vez y fuera del render.
- **`staleTime` antes que apagar refetches**: un dato que no cambia en la
  sesión lleva un `staleTime` alto, no `refetchOnMount: false` en cada
  consulta.
- **El resultado de `useQuery` no se desarma con rest**
  (`const { data, ...rest }`), porque desactiva el seguimiento de lo que se
  lee, y no entra entero en las dependencias de un hook.
- **Con `useSuspenseQuery`**, la carga y el error los ponen `<Suspense>` y el
  error boundary, y no se condiciona con `enabled`.
