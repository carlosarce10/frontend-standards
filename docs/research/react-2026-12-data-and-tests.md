# Complemento: datos, estado y pruebas en React (verificado el 2026-12-14)

> Segunda pasada de [react-2026-12.md](react-2026-12.md), centrada en TanStack Query, formularios,
> routing y pruebas. Toda línea es dato verificado salvo las marcadas [inferencia].

## Avisos de lectura

- Las citas son extractos que devolvió la herramienta de fetch (límite de ~125 caracteres), no HTML crudo. `[...]` marca un corte; en algunas se perdió el marcado de enlaces o énfasis. Conviene comprobar a mano las que vayan a sostener una regla crítica.
- Toda línea es dato verificado salvo las marcadas `[inferencia]`.
- En `lint:`, solo los prefijos `@tanstack/query/` y `vitest/` aparecieron literales; para el resto doy `plugin: regla`.

## Versiones documentadas hoy

- react 19.3 (etiqueta "Latest version: 19.3", sin parche) — <https://react.dev/versions> — coincide con 19.3.x
- react-router 8.5.4 (selector "latest (8.5.4)") — <https://reactrouter.com/home> — coincide
- @tanstack/react-router 1.171.0 (página de releases; las docs no muestran etiqueta) — <https://github.com/TanStack/router/releases> — coincide
- @tanstack/react-query 5.108.7 (releases, 08 Dec; las docs "latest" no muestran etiqueta) — <https://github.com/TanStack/query/releases> — coincide
- @tanstack/eslint-plugin-query (versión no mostrada) — <https://tanstack.com/query/latest/docs/eslint/eslint-plugin-query>
- zustand 5.1.0 (releases, 06 Nov; docs sin etiqueta, "Last Updated: 12/3/2026") — <https://github.com/pmndrs/zustand/releases> — coincide
- jotai v3 ("Welcome to the Jotai v3 documentation!") — <https://jotai.org/docs> — coincide en major
- react-hook-form v7 (etiqueta del sitio; releases: 7.93.0 Latest, 8.0.0-beta.5 pre-release) — <https://react-hook-form.com/get-started> — coincide
- @hookform/resolvers 7.0.16 (releases, Dec 13; README sin versión) — <https://github.com/react-hook-form/resolvers/releases> — coincide
- zod "Zod 4" (banner de 4.6) — <https://zod.dev/> — coincide
- @tanstack/react-form (docs sin etiqueta) — <https://github.com/TanStack/form/releases> — DESAJUSTE: releases muestra arriba 2.0.0-alpha.4 (pre-release, 13 Dec); no pude confirmar que las docs "latest" describan 1.x
- nuqs 2.10.3 ("nuqs@2.10.3") — <https://nuqs.dev/docs/adapters> — coincide
- vitest v5.1.2 (selector) — <https://vitest.dev/guide/> — coincide
- @testing-library/react 16.3.3 (releases, 27 Aug 2026; docs sin etiqueta) — <https://github.com/testing-library/react-testing-library/releases> — coincide
- @testing-library/dom (versión no mostrada en ninguna página leída) — <https://testing-library.com/docs/dom-testing-library/api-async>
- @testing-library/user-event 14 ("These docs describe `user-event@14`", sin parche) — <https://testing-library.com/docs/user-event/intro> — coincide en major
- @testing-library/jest-dom 8.0.0 (releases, 2026-11-19) — <https://github.com/testing-library/jest-dom/releases> — coincide
- msw 3.0.10 (releases, Dec 8 2026; docs sin etiqueta pero con API v3) — <https://github.com/mswjs/msw/releases> — coincide
- playwright 1.66 (release notes) — <https://playwright.dev/docs/release-notes>
- eslint-plugin-testing-library, eslint-plugin-jest-dom, @vitest/eslint-plugin, eslint-plugin-playwright: los READMEs no muestran versión (testing-library lista guías de migración hasta v7).

## Slice 1 — Datos y estado

### TanStack Query: modelo y defaults

- Gestiona el estado de servidor con Query, no con un store de cliente — es remoto, asíncrono y puede quedar obsoleto — lint: ? — cita: "Can potentially become "out of date" in your applications if you're not careful" — fuente: <https://tanstack.com/query/latest/docs/framework/react/overview>
- Reserva el gestor de estado de cliente para estado de UI; Query no lo sustituye — son responsabilidades distintas — lint: ? — cita: "In this situation it's important to note that TanStack Query is not a replacement for local/client state management." — fuente: <https://tanstack.com/query/latest/docs/framework/react/guides/does-this-replace-client-state>
- Ajusta `staleTime` antes que apagar refetches — por defecto todo dato cacheado es stale y se refetchea al montar, enfocar y reconectar — lint: ? — cita: "Setting staleTime is the recommended way to avoid excessive refetches [...]" — fuente: <https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults>
- Usa `staleTime: 'static'` para datos fijos en la sesión e `Infinity` si aún quieres invalidar a mano — `'static'` ignora incluso `invalidateQueries` — lint: ? — cita: "Use Infinity when you still want manual invalidation to work." — fuente: <https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults>
- Cuenta con 3 reintentos en queries y ninguno en mutaciones — el error tarda en llegar a la UI — lint: ? — cita: "Queries that fail are silently retried 3 times, with exponential backoff delay [...]" — fuente: <https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults>
- Devuelve datos JSON-compatibles desde `queryFn` — el structural sharing solo conserva referencias con JSON — lint: ? — cita: "This optimization only works if the `queryFn` returns JSON compatible data." — fuente: <https://tanstack.com/query/latest/docs/framework/react/guides/render-optimizations>

### Query keys y `queryOptions`

- Declara las keys como array serializable — se hashean de forma determinista — lint: ? — cita: "Query keys have to be an Array at the top level" — fuente: <https://tanstack.com/query/latest/docs/framework/react/guides/query-keys>
- Incluye en la key toda variable que use `queryFn` — la key identifica el dato cacheado — lint: @tanstack/query/exhaustive-deps — cita: "If your query function depends on a variable, include it in your query key" — fuente: <https://tanstack.com/query/latest/docs/framework/react/guides/query-keys>
- Define key y fn juntas con `queryOptions` y reutilízalas en hooks y `queryClient` — un solo sitio tipado — lint: @tanstack/query/prefer-query-options (solo en `flat/recommended-strict`) — cita: "One of the best ways to share `queryKey` and `queryFn` between multiple places" — fuente: <https://tanstack.com/query/latest/docs/framework/react/guides/query-options>
- Sobrescribe por componente con spread y `select` — la inferencia se conserva — lint: ? — cita: "You can still override some options at the component level" — fuente: <https://tanstack.com/query/latest/docs/framework/react/guides/query-options>
- Extrae opciones de mutación con `mutationOptions` — mismo patrón tipado — lint: ? — cita: "Similarly to `queryOptions`, you can use `mutationOptions` to extract mutation options into a separate function:" — fuente: <https://tanstack.com/query/latest/docs/framework/react/typescript>
- No esperes una guía oficial de key factories — la doc de keys no las explica; solo enlaza un paquete comunitario — lint: ? — cita: "Query Key Factory Package" (título del enlace en lecturas adicionales) — fuente: <https://tanstack.com/query/latest/docs/framework/react/guides/query-keys>
- Ordena las keys de genérico a específico, con una factory por feature — permite invalidar por prefijo (blog del mantenedor, no doc oficial; 2022) — lint: ? — cita: "That's why I recommend one Query Key factory per feature." — fuente: <https://tkdodo.eu/blog/effective-react-query-keys>
- Combina factory y `queryOptions`, colocadas en la feature — key y fn no deben separarse (blog del mantenedor, no doc oficial) — lint: ? — cita: "Separating QueryKey from QueryFunction was a mistake." — fuente: <https://tkdodo.eu/blog/the-query-options-api>
- No compartas key entre `useQuery` y `useInfiniteQuery` — comparten entrada de caché con forma distinta (blog del mantenedor, no doc oficial) — lint: ? — cita: "you cannot use the same key for useQuery and useInfiniteQuery." — fuente: <https://tkdodo.eu/blog/effective-react-query-keys>

### Query functions

- Lanza en `queryFn` cuando la respuesta no es OK — `fetch` no lanza solo — lint: ? — cita: "some utilities like `fetch` do not throw errors by default." — fuente: <https://tanstack.com/query/latest/docs/framework/react/guides/query-functions>
- No devuelvas `undefined` desde `queryFn` — no es un valor cacheable — lint: @tanstack/query/no-void-query-fn — cita: "On success, the resolved value may be anything except `undefined`." — fuente: <https://tanstack.com/query/latest/docs/framework/react/guides/query-functions>
- Usa `queryClient.query(options)` para fetch imperativo — `fetchQuery`, `prefetchQuery` y `ensureQueryData` figuran deprecados — lint: ? — cita: "Asynchronous method to fetch and cache a query, resolving with the data or throwing with the error." — fuente: <https://tanstack.com/query/latest/docs/reference/QueryClient>

### Mutaciones, invalidación y optimista

- Pon la lógica imprescindible en los callbacks de `useMutation`, no en los de `mutate()` — estos no corren si el componente se desmonta — lint: ? — cita: "Please keep in mind that those additional callbacks won't run if your component unmounts" — fuente: <https://tanstack.com/query/latest/docs/framework/react/guides/mutations>
- Invalida las queries relacionadas y haz `await` de la promesa — la mutación sigue pendiente hasta refrescar — lint: ? — cita: "Returning a Promise on `onSuccess` makes sure the data is updated before the mutation is entirely complete" — fuente: <https://tanstack.com/query/latest/docs/framework/react/guides/invalidations-from-mutations>
- Escribe los callbacks con la firma actual y en orden — la inferencia depende del orden de propiedades — lint: @tanstack/query/mutation-property-order — cita: "onError: (error, variables, onMutateResult, context) => {" — fuente: <https://tanstack.com/query/latest/docs/framework/react/guides/mutations>
- Actualiza la caché con `setQueryData` de forma inmutable — mutar rompe la detección de cambios — lint: ? — cita: "Updates via setQueryData must be performed in an immutable way." — fuente: <https://tanstack.com/query/latest/docs/framework/react/guides/updates-from-mutation-responses>
- Invalida por prefijo y usa `exact: true` para una sola query — el matching es parcial por defecto — lint: ? — cita: "pass an `exact: true` option to the `invalidateQueries` method." — fuente: <https://tanstack.com/query/latest/docs/framework/react/guides/query-invalidation>
- Para optimista en un solo sitio, pinta `variables` mientras `isPending` — no toca la caché — lint: ? — cita: "This is the simpler variant, as it doesn't interact with the cache directly." — fuente: <https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates>
- Para optimista en varios sitios, usa `onMutate` con rollback e invalida en `onSettled` — la caché propaga el cambio — lint: ? — cita: "use the result returned from onMutate to roll back" — fuente: <https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates>
- Serializa mutaciones relacionadas con `scope.id` — por defecto corren en paralelo — lint: ? — cita: "All mutations with the same `scope.id` will run in serial" — fuente: <https://tanstack.com/query/latest/docs/framework/react/guides/mutations>
- Prefiere `mutate` a `mutateAsync` — no tienes que capturar el error (blog del mantenedor, no doc oficial) — lint: ? — cita: "I would still argue that you should almost always use `mutate`." — fuente: <https://tkdodo.eu/blog/mastering-mutations-in-react-query>
- Deja toasts y redirecciones en los callbacks de `mutate` — son asunto de UI (blog del mantenedor, no doc oficial) — lint: ? — cita: "Do UI related things like redirects or showing toast notifications in `mutate` callbacks." — fuente: <https://tkdodo.eu/blog/mastering-mutations-in-react-query>
- No copies datos de `useQuery` a estado local — dejan de recibir actualizaciones en segundo plano (blog del mantenedor, no doc oficial) — lint: ? — cita: "If you get data from `useQuery`, try not to put that data into local state." — fuente: <https://tkdodo.eu/blog/practical-react-query>

### Render, Suspense y TypeScript

- No uses rest destructuring sobre el resultado de `useQuery` — desactiva las propiedades rastreadas — lint: @tanstack/query/no-rest-destructuring — cita: "If you use object rest destructuring, you will disable this optimization." — fuente: <https://tanstack.com/query/latest/docs/framework/react/guides/render-optimizations>
- Pasa a `select` una función estable — una inline corre en cada render — lint: ? — cita: "extract it to a stable function reference if it doesn't have any dependencies" — fuente: <https://tanstack.com/query/latest/docs/framework/react/guides/render-optimizations>
- No metas el resultado de un hook de query en arrays de dependencias — el objeto no es estable — lint: @tanstack/query/no-unstable-deps — cita: "Disallow putting the result of query hooks directly in a React hook dependency array" — fuente: <https://tanstack.com/query/latest/docs/eslint/no-unstable-deps>
- Crea el `QueryClient` una sola vez, fuera del render — lint: @tanstack/query/stable-query-client — cita: "Automatic fixes are available when the client is assigned to a variable." — fuente: <https://tanstack.com/query/latest/docs/eslint/stable-query-client>
- Con `useSuspenseQuery`, delega carga y error en Suspense y error boundaries — `data` siempre está definido — lint: ? — cita: "When using suspense mode, `status` states and `error` objects are not needed." — fuente: <https://tanstack.com/query/latest/docs/framework/react/guides/suspense>
- No intentes `enabled` con `useSuspenseQuery` — no existe la opción — lint: ? — cita: "you therefore can't conditionally enable / disable the Query." — fuente: <https://tanstack.com/query/latest/docs/framework/react/guides/suspense>
- Evita varias queries suspendidas en un mismo componente — se encadenan en serie — lint: ? — cita: "all your Queries inside one component are fetched in serial." — fuente: <https://tanstack.com/query/latest/docs/framework/react/guides/suspense>
- Ofrece reintento con `QueryErrorResetBoundary` — lint: ? — cita: "Query errors can be reset with the `QueryErrorResetBoundary` component or with the `useQueryErrorResetBoundary` hook." — fuente: <https://tanstack.com/query/latest/docs/framework/react/guides/suspense>
- Tipa el retorno de `queryFn` y no pases genéricos a mano — los tipos fluyen solos — lint: ? — cita: "This works best if your `queryFn` has a well-defined returned type." — fuente: <https://tanstack.com/query/latest/docs/framework/react/typescript>
- Desactiva queries con `skipToken` en TypeScript, sabiendo que `refetch` deja de funcionar — lint: ? — cita: "`refetch` from `useQuery` will not work with `skipToken`." — fuente: <https://tanstack.com/query/latest/docs/framework/react/guides/disabling-queries>
- Usa `isLoading` en queries deshabilitadas o lazy — `isPending` sería true sin estar cargando — lint: ? — cita: "If you are using disabled or lazy queries, you can use the `isLoading` flag instead." — fuente: <https://tanstack.com/query/latest/docs/framework/react/guides/disabling-queries>

### Tests de Query y plugin ESLint

- Crea un `QueryClient` nuevo por test dentro de un wrapper — aísla la caché — lint: ? — cita: "This helps to ensure that our test is completely isolated from any other tests." — fuente: <https://tanstack.com/query/latest/docs/framework/react/guides/testing>
- Desactiva `retry` en el client de test y no lo fijes en la query — si no, los tests de error agotan el timeout — lint: ? — cita: "It is important to know that this will only work if your actual useQuery has no explicit retries set." — fuente: <https://tanstack.com/query/latest/docs/framework/react/guides/testing>
- Prueba hooks de query con `renderHook` y `waitFor` sobre `isSuccess` — lint: ? — cita: "Here we are making use of `waitFor` and waiting until the query status indicates that the request has succeeded." — fuente: <https://tanstack.com/query/latest/docs/framework/react/guides/testing>
- Activa el preset flat del plugin — lint: `pluginQuery.configs['flat/recommended']` — cita: "pluginQuery.configs['flat/recommended-strict']" (variante estricta) — fuente: <https://tanstack.com/query/latest/docs/eslint/eslint-plugin-query>

Reglas del plugin (8): `@tanstack/query/exhaustive-deps`, `no-rest-destructuring`, `stable-query-client`, `no-unstable-deps`, `infinite-query-property-order`, `no-void-query-fn`, `mutation-property-order`, `prefer-query-options`. Todas están en recommended salvo `prefer-query-options`, que solo está en strict.

### Zustand v5

- Selecciona solo lo que el componente usa — re-renderiza cuando cambia esa porción — lint: ? — cita: "Select your state and the consuming component will re-render when that state changes." — fuente: <https://zustand.docs.pmnd.rs/learn/getting-started/introduction>
- No llames al hook del store sin selector — lint: ? — cita: "You can, but bear in mind that it will cause the component to update on every state change!" — fuente: <https://github.com/pmndrs/zustand>
- Envuelve en `useShallow` los selectores que devuelven objeto o array nuevo — en v5 una referencia nueva puede causar bucle infinito — lint: ? — cita: "If a selector returns a new reference, it may cause infinite loops." — fuente: <https://zustand.docs.pmnd.rs/reference/migrations/migrating-to-v5.html>
- Importa `useShallow` desde su ruta propia — lint: ? — cita: "import { useShallow } from 'zustand/react/shallow'" — fuente: <https://zustand.docs.pmnd.rs/learn/guides/prevent-rerenders-with-use-shallow.html>
- No desestructures un objeto devuelto por el selector — lint: ? — cita: "However, directly destructuring properties from that object can cause unnecessary re-renders." — fuente: <https://zustand.docs.pmnd.rs/learn/guides/beginner-typescript.html>
- Usa selectores también para las acciones — lint: ? — cita: "We recommend using selectors when using either the properties or actions from the store." — fuente: <https://zustand.docs.pmnd.rs/learn/guides/auto-generating-selectors.html>
- Coloca las acciones dentro del store; a nivel de módulo es la alternativa — lint: ? — cita: "The recommended usage is to colocate actions and states within the store." — fuente: <https://zustand.docs.pmnd.rs/learn/guides/practice-with-no-store-actions.html>
- Mantén un único store global y pártelo en slices cuando crezca — lint: ? — cita: "Your application's global state should be located in a single Zustand store." — fuente: <https://zustand.docs.pmnd.rs/learn/guides/flux-inspired-practice.html>
- Aplica middleware solo en el store combinado, nunca dentro de un slice — lint: ? — cita: "Please keep in mind you should only apply middleware in the combined store." — fuente: <https://zustand.docs.pmnd.rs/learn/guides/slices-pattern.html>
- Actualiza siempre con `set` o `setState` — garantiza merge y notificación — lint: ? — cita: "Always use `set` (or `setState`) to perform updates to your store." — fuente: <https://zustand.docs.pmnd.rs/learn/guides/flux-inspired-practice.html>
- Copia inmutablemente el estado anidado (spread o Immer) — `set` solo mezcla un nivel — lint: ? — cita: "Zustand merges the object you pass to `set` into the current state, one level deep." — fuente: <https://zustand.docs.pmnd.rs/learn/guides/updating-state.html>
- Tipa con la forma currificada `create<T>()(...)` — TypeScript no puede inferir `T` — lint: ? — cita: "It is a workaround for microsoft/TypeScript#10571." — fuente: <https://zustand.docs.pmnd.rs/learn/guides/advanced-typescript.html>
- Pon `devtools` como el middleware más externo — lint: ? — cita: "we recommend using `devtools` middleware as last as possible." — fuente: <https://zustand.docs.pmnd.rs/learn/guides/advanced-typescript.html>
- En `persist`, usa `name` único, `partialize` y sube `version` al cambiar la forma — lint: ? — cita: "Bump the version when you make a breaking change to the persisted shape (e.g., renaming a field)." — fuente: <https://zustand.docs.pmnd.rs/reference/middlewares/persist.html>
- Valida tú lo rehidratado desde storage — lint: ? — cita: "`createJSONStorage` relies on `JSON.parse` and `JSON.stringify` and does not perform any runtime validation." — fuente: <https://zustand.docs.pmnd.rs/reference/middlewares/persist.html>
- Instala `immer` aparte y trata el estado como congelado — lint: ? — cita: "Immer freezes the state it produces, so after the first update through `set`, the objects in your state are read-only." — fuente: <https://zustand.docs.pmnd.rs/reference/middlewares/immer.html>
- Nombra las acciones para devtools con el tercer argumento de `set` — lint: ? — cita: "If an action type name is not provided, it defaults to 'anonymous'." — fuente: <https://zustand.docs.pmnd.rs/reference/middlewares/devtools.html>
- Para igualdad custom usa `createWithEqualityFn` de `zustand/traditional` — lint: ? — cita: "The `create` function in v5 does not support customizing the equality function." — fuente: <https://zustand.docs.pmnd.rs/reference/migrations/migrating-to-v5.html>
- En tests, resetea los stores con un mock de `zustand` y usa RTL — lint: ? — cita: "We recommend using React Testing Library (RTL) to test out React components that connect to Zustand." — fuente: <https://zustand.docs.pmnd.rs/learn/guides/testing.html>

### React Router 8 y nuqs

- [inferencia] Usa Data mode (`createBrowserRouter` + `RouterProvider`) en una SPA de Vite — la doc no elige modo por arquitectura, sino por cuánto control quieres — lint: ? — cita: "want data features but also want to have control over bundling, data, and server abstractions" — fuente: <https://reactrouter.com/start/modes>
- Importa todo de `react-router`, y `RouterProvider` de `react-router/dom`; desinstala `react-router-dom` — lint: ? — cita: "React Router v8 removes the `react-router-dom` re-export package." — fuente: <https://reactrouter.com/upgrading/v7>
- Sube antes a Node 22.22+ y React 19.2.7+ — lint: ? — cita: "React Router v8 requires the following minimum versions." — fuente: <https://reactrouter.com/upgrading/v7>
- Divide código por ruta con `lazy` en el objeto de ruta — lint: ? — cita: "Most properties can be lazily imported to reduce the initial bundle size." — fuente: <https://reactrouter.com/start/data/route-object>
- Usa la forma objeto de `lazy` para cargar loader y componente por separado (solo verificado en el changelog de v7.5.0) — lint: ? — cita: "We've introduced a new `route.lazy` API which gives you more granular control over the lazy loading of route properties." — fuente: <https://reactrouter.com/changelog>
- Define siempre un error boundary raíz — lint: ? — cita: "All applications should at a minimum export a root error boundary." — fuente: <https://reactrouter.com/how-to/error-boundary>
- En Data mode, lee el error con `useRouteError` — `ErrorBoundary` no recibe props; `errorElement` sigue documentado — lint: ? — cita: "In Data Mode, the `ErrorBoundary` doesn't receive props, so you can access it via `useRouteError`:" — fuente: <https://reactrouter.com/how-to/error-boundary>
- No uses error boundaries para errores de validación de formularios — lint: ? — cita: "Error boundaries are not intended for rendering form validation errors or error reporting." — fuente: <https://reactrouter.com/how-to/error-boundary>
- Guarda en la URL el estado compartible en vez de sincronizar `useState` — lint: ? — cita: "Instead of synchronizing state, you can simply read and set the state in the URL directly with boring old HTML forms:" — fuente: <https://reactrouter.com/explanation/state-management>
- No encadenes varios `setSearchParams` en el mismo tick — navega y no encola como `setState` — lint: ? — cita: "Multiple calls to `setSearchParams` in the same tick will not build on the prior value." — fuente: <https://reactrouter.com/api/hooks/useSearchParams>
- No mutes `searchParams` — es referencia estable pero mutable — lint: ? — cita: "Note that `searchParams` is a stable reference, so you can reliably use it as a dependency in React's useEffect hooks." — fuente: <https://reactrouter.com/api/hooks/useSearchParams>
- No esperes typegen de rutas fuera de Framework mode — la página lo marca como no disponible en Data ni Declarative — lint: ? — cita: "React Router generates types for each route in your app to provide type safety for the route module exports." — fuente: <https://reactrouter.com/explanation/type-safety>
- Ten presente que la doc de React Router considera redundante la caché de cliente; no ofrece guía de loaders con una librería externa — lint: ? — cita: "In fact, most React Router applications forgo them entirely." — fuente: <https://reactrouter.com/explanation/state-management>
- Deja al router el "cuándo" y a Query el "qué" (blog del mantenedor, no doc oficial; 2022 y desfasado: usa `ensureQueryData`, hoy deprecado) — lint: ? — cita: "React Router is about when, data caching libs are about what." — fuente: <https://tkdodo.eu/blog/react-query-meets-react-router>
- Testea componentes con hooks del router usando `createRoutesStub` — lint: ? — cita: "You can use `createRoutesStub` in data and framework modes." — fuente: <https://reactrouter.com/start/data/testing>
- Considera nuqs para search params tipados con API tipo `useState`; tiene adaptador `nuqs/adapters/react-router/v8` y `nuqs/adapters/react` — lint: ? — cita: "Supports Next.js (app & pages routers), React SPA, Remix, React Router, TanStack Router, and more." — fuente: <https://nuqs.dev/>

### Formularios: React Hook Form 7 y resolvers 7

- Registra inputs nativos no controlados por defecto — lint: ? — cita: "This library embraces uncontrolled components and native HTML inputs." — fuente: <https://react-hook-form.com/get-started>
- Valida con schema vía `resolver` y no lo mezcles con validadores built-in — lint: ? — cita: "A resolver cannot be used with the built-in validators (e.g.: required, min, etc.)" — fuente: <https://react-hook-form.com/docs/useform>
- Da `defaultValues` completos y sin `undefined` — lint: ? — cita: "You should avoid providing undefined as a default value, as it conflicts with the default state of a controlled component." — fuente: <https://react-hook-form.com/docs/useform>
- Evita `mode: 'onChange'` salvo necesidad — lint: ? — cita: "Warning: this often comes with a significant impact on performance." — fuente: <https://react-hook-form.com/docs/useform>
- Usa `values` para datos externos o de servidor — lint: ? — cita: "The values prop will react to changes and update the form values [...]" — fuente: <https://react-hook-form.com/docs/useform>
- Mantén estable la referencia de la prop `errors` — lint: ? — cita: "Keep the errors object reference-stable to avoid infinite re-renders." — fuente: <https://react-hook-form.com/docs/useform>
- No dependas del objeto completo de `useForm` en efectos; desestructura métodos — lint: ? — cita: "In a future major release, the useForm return value will be memoized to optimize performance [...]" — fuente: <https://react-hook-form.com/docs/useform>
- Usa `Controller` para componentes controlados de librerías de UI y no los registres otra vez — lint: ? — cita: "Do not `register` input again. This component is made to take care of the registration process." — fuente: <https://react-hook-form.com/docs/usecontroller/controller>
- Crea inputs controlados reutilizables con `useController` — lint: ? — cita: "It's useful for creating reusable Controlled input." — fuente: <https://react-hook-form.com/docs/usecontroller>
- Envuelve en `FormProvider` antes de usar `useFormContext` — lint: ? — cita: "You need to wrap your form with the `FormProvider` component for `useFormContext` to work properly." — fuente: <https://react-hook-form.com/docs/useformcontext>
- En `useFieldArray` (v7), usa `field.id` como key, nunca el índice — lint: ? — cita: "The `field.id` (and not `index`) must be added as the component key to prevent re-renders breaking the fields:" — fuente: <https://react-hook-form.com/docs/usefieldarray>
- En `useFieldArray`, no encadenes acciones y pasa objetos completos a `append` — lint: ? — cita: "It's recommended to not stack actions one after another." — fuente: <https://react-hook-form.com/docs/usefieldarray>
- Importa el resolver por subruta; acepta schemas de `zod` o `zod/v4` — lint: ? — cita: "import { zodResolver } from '@hookform/resolvers/zod';" — fuente: <https://github.com/react-hook-form/resolvers>
- Omite el genérico de `useForm` o pasa los tres (input, contexto, output) — con `.default()` o transforms divergen — lint: ? — cita: "useForm<z.input<typeof schema>, any, z.output<typeof schema>>" — fuente: <https://github.com/react-hook-form/resolvers>

### Zod 4

- Define el schema y deriva el tipo de él — lint: ? — cita: "You can extract this type with the `z.infer<>` utility and use it however you like." — fuente: <https://zod.dev/basics>
- Usa `z.input` y `z.output` cuando el schema transforma — lint: ? — cita: "In some cases, the input & output types of a schema can diverge." — fuente: <https://zod.dev/basics>
- Usa los formatos top-level (`z.email()`, `z.uuid()`, `z.url()`) — lint: ? — cita: "The method forms (`z.string().email()`) still exist and work as before, but are now deprecated." — fuente: <https://zod.dev/v4/changelog>
- Personaliza mensajes con el parámetro `error` — lint: ? — cita: "The `invalid_type_error` / `required_error` params have been dropped." — fuente: <https://zod.dev/v4/changelog>
- Aplana errores de formularios planos con `z.flattenError()` — lint: ? — cita: "In this case, use `z.flattenError()` to retrieve a clean, shallow error object." — fuente: <https://zod.dev/error-formatting>
- Usa `.extend()` en vez de `.merge()` y `z.enum()` en vez de `z.nativeEnum()` — lint: ? — cita: "The `.merge()` method on `ZodObject` has been deprecated in favor of `.extend()`." — fuente: <https://zod.dev/v4/changelog>
- Trata como `unknown` la entrada de `z.coerce` — lint: ? — cita: "The input type of all `z.coerce` schemas is now `unknown`." — fuente: <https://zod.dev/v4/changelog>
- No lances dentro de transforms — lint: ? — cita: "Transform functions should never throw." — fuente: <https://zod.dev/api>
- Usa Zod normal salvo límite estricto de bundle — lint: ? — cita: "In general you should probably use regular Zod unless you have uncommonly strict constraints around bundle size." — fuente: <https://zod.dev/packages/mini>
- Compila con TypeScript 5.5+ y `strict` — lint: ? — cita: "Zod is tested against TypeScript v5.5 and later." — fuente: <https://zod.dev/>

### Formularios nativos de React 19 y TanStack Form

- Considera `<form action={fn}>` como la API preferida de envío; las páginas leídas no mencionan librerías de formularios — lint: ? — cita: "Starting in React 19, the `action` prop is the preferred API for form submissions." — fuente: <https://react.dev/reference/react-dom/components/form>
- Con `action`, cuenta con que los campos no controlados se resetean tras el éxito — lint: ? — cita: "If you pass a function to `action` or `formAction`, React resets all uncontrolled field elements after the Action succeeds." — fuente: <https://react.dev/reference/react-dom/components/form>
- Con `useActionState`, devuelve los errores de validación como estado — lint: ? — cita: "Return validation errors and submitted values from the Action to display an error without clearing the affected fields." — fuente: <https://react.dev/reference/react/useActionState>
- Llama a `useFormStatus` desde un componente hijo del `<form>` — lint: ? — cita: "`useFormStatus` will not return status information for a `<form>` rendered in the same component." — fuente: <https://react.dev/reference/react-dom/hooks/useFormStatus>
- Llama al setter de `useOptimistic` dentro de una Action — lint: ? — cita: "The optimistic setter function must be called inside `startTransition`:" — fuente: <https://react.dev/reference/react/useOptimistic>
- No programes rollback manual con `useOptimistic` — lint: ? — cita: "If the Action throws an error, the Transition still ends, and React renders with whatever `value` currently is." — fuente: <https://react.dev/reference/react/useOptimistic>
- Ten TanStack Form como alternativa headless (npm 1.33.6; hay 2.0.0-alpha.4 en releases) — lint: ? — cita: "We also support Valibot, ArkType, and any other standard schema library," — fuente: <https://tanstack.com/form/latest/docs/framework/react/quick-start>

## Slice 2 — Testing

### Testing Library: queries

- Escribe tests que se parezcan al uso real — lint: ? — cita: "The more your tests resemble the way your software is used, the more confidence they can give you." — fuente: <https://testing-library.com/docs/guiding-principles>
- Sigue este orden de queries: `getByRole`, `getByLabelText`, `getByPlaceholderText`, `getByText`, `getByDisplayValue`, `getByAltText`, `getByTitle`, `getByTestId` — lint: ? — cita: "This should be your top preference for just about everything." (sobre `getByRole`) — fuente: <https://testing-library.com/docs/queries/about>
- Filtra `getByRole` con `name`; si no encuentras el elemento, revisa la accesibilidad — lint: ? — cita: "There's not much you can't get with this (if you can't, it's possible your UI is inaccessible)." — fuente: <https://testing-library.com/docs/queries/about>
- Usa `getByLabelText` en campos de formulario — lint: ? — cita: "This method is really good for form fields." — fuente: <https://testing-library.com/docs/queries/about>
- Deja `getByTestId` como último recurso — lint: eslint-plugin-testing-library: no-test-id-queries y consistent-data-testid (en ningún preset) — cita: "The user cannot see (or hear) these, so this is only recommended for cases where you can't match by role or text [...]" — fuente: <https://testing-library.com/docs/queries/about>
- Usa `queryBy*` solo para afirmar ausencia — lint: eslint-plugin-testing-library: prefer-presence-queries — cita: "This is useful for asserting an element that is not present." — fuente: <https://testing-library.com/docs/queries/about>
- Consulta mediante `screen` — lint: eslint-plugin-testing-library: prefer-screen-queries — cita: "(using `screen` is recommended)" — fuente: <https://testing-library.com/docs/queries/about>
- No consultes por clase o id ni accedas a nodos — lint: eslint-plugin-testing-library: no-container, no-node-access — cita: "Note that using this as an escape hatch to query by class or id is not recommended because they are invisible to the user." — fuente: <https://testing-library.com/docs/queries/about>

### Testing Library: asincronía

- Usa `findBy*` para lo que aparece de forma asíncrona, en vez de `waitFor` + `getBy*` — lint: eslint-plugin-testing-library: prefer-find-by — cita: "`findBy` methods are a combination of `getBy` queries and `waitFor`." — fuente: <https://testing-library.com/docs/dom-testing-library/api-async>
- Haz `await` de queries y utilidades async — lint: eslint-plugin-testing-library: await-async-queries, await-async-utils — cita: "Enforce promises from async queries to be handled" — fuente: <https://raw.githubusercontent.com/testing-library/eslint-plugin-testing-library/main/README.md>
- Dentro de `waitFor`, pon solo aserciones idempotentes — el callback se ejecuta varias veces — lint: eslint-plugin-testing-library: no-wait-for-side-effects — cita: "`waitFor` may run the callback a number of times until the timeout is reached." — fuente: <https://testing-library.com/docs/dom-testing-library/api-async>
- Pon una sola aserción por `waitFor` (blog del creador, no doc oficial) — lint: eslint-plugin-testing-library: no-wait-for-multiple-assertions — cita: "only put one assertion in a callback." — fuente: <https://kentcdodds.com/blog/common-mistakes-with-react-testing-library>
- Saca los efectos fuera de `waitFor` (blog del creador, no doc oficial) — lint: eslint-plugin-testing-library: no-wait-for-side-effects — cita: "put side-effects outside `waitFor` callbacks and reserve the callback for assertions only." — fuente: <https://kentcdodds.com/blog/common-mistakes-with-react-testing-library>
- Espera desapariciones con `queryBy*` — lint: eslint-plugin-testing-library: prefer-query-by-disappearance — cita: "Suggest using `queryBy*` queries when waiting for disappearance" — fuente: <https://raw.githubusercontent.com/testing-library/eslint-plugin-testing-library/main/README.md>

### Testing Library: interacción, render y setup

- Simula interacciones con `user-event`, no con `fireEvent` — lint: eslint-plugin-testing-library: prefer-user-event (en ningún preset) — cita: "This is why you should use `user-event` to test interaction with your components." — fuente: <https://testing-library.com/docs/user-event/intro>
- Llama a `userEvent.setup()` antes de renderizar — lint: eslint-plugin-testing-library: prefer-user-event-setup (en ningún preset) — cita: "We recommend invoking `userEvent.setup()` before the component is rendered." — fuente: <https://testing-library.com/docs/user-event/intro>
- No renderices ni uses `userEvent` en hooks before/after — lint: eslint-plugin-testing-library: no-render-in-lifecycle — cita: "We discourage rendering or using any `userEvent` functions outside of the test itself - e.g. in a `before`/`after` [...]" — fuente: <https://testing-library.com/docs/user-event/intro>
- Reserva `fireEvent` para eventos concretos que user-event no cubre — lint: ? — cita: "In these cases you can use `fireEvent` to dispatch the concrete events that your software relies on." — fuente: <https://testing-library.com/docs/user-event/intro>
- Crea un render propio con providers en un `test-utils` y reexporta — lint: ? (ajustes `testing-library/utils-module` y `testing-library/custom-renders`) — cita: "It's often useful to define a custom render method that includes things like global context providers, data stores, etc." — fuente: <https://testing-library.com/docs/react-testing-library/setup>
- Con Vitest, activa `globals: true` para tener cleanup automático — lint: eslint-plugin-testing-library: no-manual-cleanup (solo válida si hay globals) — cita: "If you're using Vitest and want automatic cleanup to work, you can enable globals through its configuration file:" — fuente: <https://testing-library.com/docs/react-testing-library/setup>
- Sin globals, llama a `cleanup` en un `afterEach` de nivel superior — lint: ? (aquí `no-manual-cleanup` chocaría) — cita: "If you don't want to enable globals, you can import `cleanup` and call it manually in a top-level `afterEach` hook:" — fuente: <https://testing-library.com/docs/react-testing-library/setup>
- Prefiere `render` de un componente a `renderHook` — lint: ? — cita: "You should prefer `render` since a custom test component results in more readable and robust tests [...]" — fuente: <https://testing-library.com/docs/react-testing-library/api>
- No envuelvas en `act` lo que Testing Library ya envuelve (blog del creador, no doc oficial) — lint: eslint-plugin-testing-library: no-unnecessary-act — cita: "Learn when `act` is necessary and don't wrap things in `act` unnecessarily." — fuente: <https://kentcdodds.com/blog/common-mistakes-with-react-testing-library>
- Ante un warning de `act`, busca una actualización asíncrona posterior al fin del test — lint: ? — cita: "This warning is usually caused by an async operation causing an update after the test has already finished." — fuente: <https://testing-library.com/docs/react-testing-library/faq>
- No dejes `debug` en los tests — lint: eslint-plugin-testing-library: no-debugging-utils (nivel warn) — cita: "Disallow the use of debugging utilities like `debug`" — fuente: <https://raw.githubusercontent.com/testing-library/eslint-plugin-testing-library/main/README.md>
- Instala `@testing-library/dom` junto a RTL — lint: ? — cita: "`@testing-library/dom` was moved to a peer dependency and needs to be explicitly installed." — fuente: <https://github.com/testing-library/react-testing-library/releases>
- Mockea componentes solo en casos puntuales como animaciones — lint: ? — cita: "One case where I've found mocking to be especially useful is for animation libraries." — fuente: <https://testing-library.com/docs/react-testing-library/faq>

### jest-dom 8 y plugins ESLint

- Carga los matchers en el setup de Vitest con la entrada específica — lint: ? — cita: "import '@testing-library/jest-dom/vitest'" — fuente: <https://github.com/testing-library/jest-dom>
- Sube jest-dom 8 y Vitest 5 a la vez — lint: ? — cita: "As of v8, this library supports vitest 5 or later." — fuente: <https://github.com/testing-library/jest-dom>
- Usa matchers de jest-dom en vez de comprobar propiedades del DOM — lint: eslint-plugin-jest-dom: prefer-in-document — cita: "Prefer .toBeInTheDocument() for asserting the existence of a DOM node" — fuente: <https://github.com/testing-library/eslint-plugin-jest-dom>
- Activa los presets flat — lint: `testingLibrary.configs['flat/react']` y `require("eslint-plugin-jest-dom").configs["flat/recommended"]` — cita: "...testingLibrary.configs['flat/react']," — fuente: <https://raw.githubusercontent.com/testing-library/eslint-plugin-testing-library/main/README.md>

Reglas de eslint-plugin-testing-library (29). Configs flat: `flat/dom`, `flat/angular`, `flat/react`, `flat/vue`, `flat/svelte`, `flat/marko`; usa una sola por archivo. Marco [R] las que están en `flat/react`.

| Regla                           | Qué hace                                        | Preset   |
| ------------------------------- | ----------------------------------------------- | -------- |
| await-async-events              | exige manejar promesas de eventos async         | [R]      |
| await-async-queries             | exige manejar promesas de queries async         | [R]      |
| await-async-utils               | exige `await` en utilidades async               | [R]      |
| consistent-data-testid          | uso consistente de `data-testid`                | ninguno  |
| no-await-sync-events            | prohíbe `await` en eventos síncronos            | [R]      |
| no-await-sync-queries           | prohíbe `await` en queries síncronas            | [R]      |
| no-container                    | prohíbe métodos de `container`                  | [R]      |
| no-debugging-utils              | prohíbe `debug` y similares                     | [R] warn |
| no-dom-import                   | prohíbe importar de DOM Testing Library         | [R]      |
| no-global-regexp-flag-in-query  | prohíbe el flag `/g` en queries                 | [R]      |
| no-manual-cleanup               | prohíbe `cleanup`                               | [R]      |
| no-node-access                  | prohíbe acceso directo a nodos                  | [R]      |
| no-promise-in-fire-event        | prohíbe promesas en `fireEvent`                 | [R]      |
| no-render-in-lifecycle          | prohíbe `render` en setup del framework         | [R]      |
| no-test-id-queries              | prohíbe queries por `data-testid`               | ninguno  |
| no-unnecessary-act              | prohíbe `act` innecesario                       | [R]      |
| no-wait-for-multiple-assertions | prohíbe varios `expect` en `waitFor`            | [R]      |
| no-wait-for-side-effects        | prohíbe efectos en `waitFor`                    | [R]      |
| no-wait-for-snapshot            | prohíbe snapshots en `waitFor`                  | [R]      |
| prefer-explicit-assert          | aserciones explícitas en vez de queries sueltas | ninguno  |
| prefer-find-by                  | `findBy*` en vez de `waitFor` + `getBy*`        | [R]      |
| prefer-implicit-assert          | aserciones implícitas con `getBy*`/`findBy*`    | ninguno  |
| prefer-presence-queries         | `get*`/`query*` adecuadas a cada matcher        | [R]      |
| prefer-query-by-disappearance   | `queryBy*` al esperar desaparición              | [R]      |
| prefer-query-matchers           | query configurada según matcher                 | ninguno  |
| prefer-screen-queries           | usar `screen`                                   | [R]      |
| prefer-user-event               | `userEvent` en vez de `fireEvent`               | ninguno  |
| prefer-user-event-setup         | `userEvent` con `setup()`                       | ninguno  |
| render-result-naming-convention | nombre válido para el retorno de `render`       | [R]      |

Reglas de eslint-plugin-jest-dom (13): `prefer-checked`, `prefer-empty`, `prefer-enabled-disabled`, `prefer-focus`, `prefer-in-document`, `prefer-required`, `prefer-to-have-attribute`, `prefer-to-have-class`, `prefer-to-have-style`, `prefer-to-have-text-content`, `prefer-to-have-value` están en recommended; `prefer-pressed` y `prefer-to-be-invalid` no. Fuente: <https://github.com/testing-library/eslint-plugin-jest-dom>

### Vitest 5

- Usa Node 22.12+ y Vite 6.4+ — lint: ? — cita: "Vitest requires Vite >=v6.4.0 and Node >=v22.12.0" — fuente: <https://vitest.dev/guide/>
- Reutiliza `vite.config` para los tests — lint: ? — cita: "Vitest reads your `vite.config.*` by default, so your existing Vite plugins and configuration work out-of-the-box." — fuente: <https://vitest.dev/guide/>
- Declara el entorno DOM; el default es `node` y la doc no prefiere jsdom ni happy-dom — lint: ? — cita: "Vitest supports both happy-dom or jsdom for mocking DOM and browser APIs." — fuente: <https://vitest.dev/guide/features>
- Ten en cuenta que Vitest recomienda Browser Mode para componentes — lint: ? — cita: "Browser Mode is the recommended approach for component testing because it provides the most accurate testing environment." — fuente: <https://vitest.dev/guide/browser/component-testing>
- [inferencia] Elige una vía por proyecto, jsdom con RTL o Browser Mode — la doc de RTL describe jsdom y la lista de paquetes Testing Library de Vitest no incluye React — lint: ? — cita: "You're migrating existing tests that use Testing Library" — fuente: <https://vitest.dev/guide/browser/component-testing>
- En Browser Mode, usa `expect.element` y `vitest/browser` — lint: ? — cita: "Use `vitest/browser` for user interactions instead of `@testing-library/user-event`" — fuente: <https://vitest.dev/guide/browser/component-testing>
- Sopesa el coste de arranque de Browser Mode — lint: ? — cita: "This can result in longer initialization times compared to other testing patterns." — fuente: <https://vitest.dev/guide/browser/why>
- Decide `globals` de forma explícita; si los activas, añade los tipos — lint: vitest/prefer-importing-vitest-globals o vitest/no-importing-vitest-globals (ninguna en recommended) — cita: "By default, `vitest` does not provide global APIs for explicitness." — fuente: <https://vitest.dev/config/globals>
- Escribe `vi.mock` en el nivel superior del archivo — lint: vitest/hoisted-apis-on-top (no recommended) — cita: "Calling them inside a function, block, or `describe`/`test` callback previously only logged a warning." — fuente: <https://vitest.dev/guide/migration>
- Pasa un `import()` a `vi.mock` para conservar tipos — lint: vitest/prefer-import-in-mock (no recommended) — cita: "Note the usage of dynamic import: `import('./example.ts')`." — fuente: <https://vitest.dev/guide/mocking/modules>
- No intentes mockear llamadas internas del mismo archivo — lint: ? — cita: "Beware that it is not possible to mock calls to methods that are called inside other methods of the same file." — fuente: <https://vitest.dev/guide/mocking/modules>
- Restaura tú las implementaciones mockeadas — `clearMocks` es `true` por defecto en v5 pero solo borra historial — lint: ? — cita: "This will clear mock history without affecting mock implementations." — fuente: <https://vitest.dev/config/clearmocks>
- Limpia o restaura mocks entre tests — lint: ? — cita: "Always remember to clear or restore mocks before or after each test run to undo mock state changes between runs!" — fuente: <https://vitest.dev/guide/mocking>
- Mockea la red con MSW (el ejemplo de esta página usa sintaxis de MSW 2) — lint: ? — cita: "It allows you to mock `http`, `WebSocket` and `GraphQL` network requests, and is framework agnostic." — fuente: <https://vitest.dev/guide/mocking/requests>
- Haz `await` de toda aserción asíncrona — en v5 falla el test si no — lint: vitest/valid-expect (recommended), vitest/require-awaited-expect-poll — cita: "Asynchronous assertions like resolves, rejects, and toMatchFileSnapshot now fail the test when they are not awaited." — fuente: <https://vitest.dev/blog/vitest-5>
- Usa `expect.poll` para reintentar una aserción y sube `timeout` si hace falta — lint: vitest/require-awaited-expect-poll — cita: "`expect.poll` makes every assertion asynchronous, so you need to await it." — fuente: <https://vitest.dev/api/expect>
- Con fake timers, recuerda que también cambian `Date` y `Temporal` — lint: ? — cita: "Beware that using `vi.useFakeTimers` also changes the `Date`'s time." — fuente: <https://vitest.dev/guide/mocking>
- Usa `vi.waitFor` con fake timers; avanza el reloj solo — lint: ? — cita: "If vi.useFakeTimers is used, vi.waitFor automatically calls vi.advanceTimersByTime(interval) in every check callback." — fuente: <https://vitest.dev/api/vi>
- Revisa qué archivos entran en coverage — por defecto solo los importados — lint: ? — cita: "By default Vitest will show only files that were imported during test run." — fuente: <https://vitest.dev/guide/coverage>
- Separa suites con `test.projects` y nombres únicos; `coverage` y `reporters` van en la raíz — lint: ? — cita: "All projects must have unique names; otherwise, Vitest will throw an error." — fuente: <https://vitest.dev/guide/projects>
- Activa el preset del plugin (requiere ESLint 9+) — lint: `vitest.configs.recommended` — cita: "...vitest.configs.recommended.rules, // you can also use vitest.configs.all.rules to enable all rules" — fuente: <https://github.com/vitest-dev/eslint-plugin-vitest>

Reglas recommended de @vitest/eslint-plugin (17 de 82): `expect-expect`, `no-commented-out-tests`, `no-conditional-expect`, `no-disabled-tests`, `no-focused-tests`, `no-identical-title`, `no-import-node-test`, `no-interpolation-in-snapshots`, `no-mocks-import`, `no-standalone-expect`, `no-unneeded-async-expect-function`, `prefer-called-exactly-once-with`, `require-local-test-context-for-concurrent-snapshots`, `valid-describe-callback`, `valid-expect`, `valid-expect-in-promise`, `valid-title`. Otros nombres: `vitest.configs.all`, `plugin:@vitest/legacy-recommended`, `vitest.environments.env.globals`.

### MSW 3

- Importa `http` y `HttpResponse` desde `msw/http` — lint: ? — cita: "Import the `http` namespace from `msw/http` and create your first _request handler_." — fuente: <https://mswjs.io/docs/quick-start>
- Arranca `setupServer` de `msw/node` en el setup: `listen`, `resetHandlers` tras cada test, `close` — lint: ? — cita: "afterEach(() => server.resetHandlers())" — fuente: <https://mswjs.io/guides/integrations/node>
- Usa `onUnhandledFrame`, no `onUnhandledRequest` — lint: ? — cita: "The `onUnhandledRequest` option of `worker.start()` and `server.listen()` has been renamed to `onUnhandledFrame`." — fuente: <https://mswjs.io/docs/migrations/2.x-to-3.x>
- [inferencia] Pon `onUnhandledFrame: 'error'` en tests — el default documentado es `"warn"` y MSW no recomienda un valor — lint: ? — cita: "Print an error and halt the frame execution." — fuente: <https://mswjs.io/api/setup-server/listen>
- Describe los happy paths en un único módulo de handlers — lint: ? — cita: "We recommend utilizing a single `handlers.js` module to describe the successful states (happy paths) of your network." — fuente: <https://mswjs.io/guides/best-practices/structuring-handlers>
- Sobrescribe por test con `server.use()` y resetea después — lint: ? — cita: "By default, calling `.use()` will create a _permanent_ override." — fuente: <https://mswjs.io/guides/best-practices/network-behavior-overrides>
- No afirmes que se hizo una request; afirma la reacción de la app — lint: ? — cita: "Instead of asserting that a particular request was made, test how your application reacts to that request." — fuente: <https://mswjs.io/guides/best-practices/avoid-request-assertions>
- Si no hay efecto observable, usa los life-cycle events — lint: ? — cita: "For those cases, please use the Life-cycle events API to provide direct assertions on requests/responses." — fuente: <https://mswjs.io/guides/best-practices/avoid-request-assertions>
- Tipa los handlers con genéricos — lint: ? — cita: "Mock Service Worker facilitates type-safe API mocking through _generic arguments_ in TypeScript." — fuente: <https://mswjs.io/guides/best-practices/typescript>
- Reutiliza los mismos handlers en el worker de navegador (verificado solo por los ejemplos de código) — lint: ? — cita: "export const worker = setupWorker(...handlers)" — fuente: <https://mswjs.io/guides/integrations/browser>
- Activa el worker solo en desarrollo, con import dinámico antes de renderizar — lint: ? — cita: "We also only want to enable API mocking in development so our production traffic is unaffected." — fuente: <https://mswjs.io/guides/integrations/browser>
- Cuida el orden de los handlers — lint: ? — cita: "Derived from the fallthrough behavior, handlers are sensitive to the order in which they are defined." — fuente: <https://mswjs.io/docs/defaults>
- Evita el mock drift con una especificación compartida — lint: ? — cita: "It's recommended to rely on a specification file that both backend and frontend can use as the source of truth." — fuente: <https://mswjs.io/guides/recipes/preventing-mock-drift>
- No llames a `listen()` o `start()` dos veces — lint: ? — cita: "Calling `server.listen()` or `worker.start()` when the respective server/worker instance is already started will throw." — fuente: <https://mswjs.io/docs/migrations/2.x-to-3.x>

### Playwright (E2E)

- Prueba comportamiento visible para el usuario — lint: ? — cita: "Automated tests should verify that the application code works for the end users, and avoid relying on implementation details [...]" — fuente: <https://playwright.dev/docs/best-practices>
- Aísla cada test — lint: ? — cita: "Test isolation improves reproducibility, makes debugging easier and prevents cascading test failures." — fuente: <https://playwright.dev/docs/best-practices>
- No pruebes dependencias de terceros; intercepta su red — lint: ? — cita: "Instead, use the Playwright Network API and guarantee the response needed." — fuente: <https://playwright.dev/docs/best-practices>
- Controla los datos si hay base de datos — lint: ? — cita: "If working with a database then make sure you control the data." — fuente: <https://playwright.dev/docs/best-practices>
- Localiza por rol, texto o label; evita CSS y XPath — lint: eslint-plugin-playwright: prefer-native-locators, no-raw-locators (no recommended) — cita: "CSS and XPath are not recommended as the DOM can often change leading to non resilient tests." — fuente: <https://playwright.dev/docs/locators>
- Usa aserciones web-first con `await expect(locator)` — lint: eslint-plugin-playwright: prefer-web-first-assertions — cita: "Don't use manual assertions that are not awaiting the expect." — fuente: <https://playwright.dev/docs/best-practices>
- No olvides ningún `await` — lint: eslint-plugin-playwright: missing-playwright-await — cita: "Use @typescript-eslint/no-floating-promises ESLint rule to make sure there are no missing awaits before [...]" — fuente: <https://playwright.dev/docs/best-practices>
- No uses esperas fijas ni `networkidle` — lint: eslint-plugin-playwright: no-wait-for-timeout, no-networkidle — cita: "Disallow usage of `page.waitForTimeout()`" — fuente: <https://github.com/mskelton/eslint-plugin-playwright>
- Depura fallos de CI con el trace viewer — lint: ? — cita: "For CI failures, use the Playwright trace viewer instead of videos and screenshots." — fuente: <https://playwright.dev/docs/best-practices>
- Activa el preset flat del plugin (67 reglas, 37 recommended) — lint: `playwright.configs['flat/recommended']` — cita: "extends: [playwright.configs['flat/recommended']]," — fuente: <https://github.com/mskelton/eslint-plugin-playwright>

### Qué va en E2E y qué en unit/componente

- Cubre en componente el contrato, las interacciones y los estados de error, carga y vacío — lint: ? — cita: "Test edge cases - Error states, loading states, empty states" — fuente: <https://vitest.dev/guide/browser/component-testing>
- No pruebes internos en tests de componente — lint: ? — cita: "Avoid testing internals - State variables, private methods, CSS classes" — fuente: <https://vitest.dev/guide/browser/component-testing>
- Escribe unit e integración con Testing Library — lint: ? — cita: "Definitely yes! You can write unit and integration tests with this library." — fuente: <https://testing-library.com/docs/react-testing-library/faq>
- [inferencia] Deja en E2E solo los flujos críticos entre páginas (auth, navegación real, integración con backend controlado) — ninguna de las tres docs define el reparto — lint: ? — cita: "Only test what you control." — fuente: <https://playwright.dev/docs/best-practices>
- [inferencia] Lleva a unit (entorno `node`) la lógica pura, los schemas Zod y los stores, y a componente (RTL + MSW) formularios y estados de red — lint: ? — cita: "Critical User Paths → Always test these" — fuente: <https://vitest.dev/guide/browser/component-testing>

## No verificado

### URLs que fallaron (404)

- `https://zustand.docs.pmnd.rs/guides/flux-inspired-practice`, `/guides/updating-state`, `/guides/slices-pattern`, `/learn.html`, `/reference.html`. Las rutas vigentes son `/learn/...html` y `/reference/...html`.
- `https://zod.dev/formatting-errors`. La vigente es `/error-formatting`.

### TanStack Query

- No vi etiqueta de versión en las docs.
- No sé en qué 5.x entraron `queryClient.query()`, `staleTime: 'static'` y `onMutateResult`.
- La página de suspense no menciona `usePrefetchQuery` ni `React.use`.
- La página de query-options no menciona la inferencia de `getQueryData`.
- No hay declaración de compatibilidad entre plugin y librería.
- No obtuve cita textual sobre `signal` y cancelación.
- Para `no-rest-destructuring`, `stable-query-client`, `prefer-query-options` e `infinite-query-property-order` solo tengo paráfrasis de la descripción.
- El mínimo de TypeScript 5.7 es paráfrasis.

### Zustand

- No vi etiqueta de versión en las docs.
- No hay frase explícita que compare stores pequeños con slices; la doc dice store único más slices.

### React Router

- La doc no recomienda un modo concreto para una SPA de Vite.
- La forma objeto de `lazy` no aparece en las páginas v8 leídas, solo en el changelog de v7.5.0.
- No encontré tipado de `useLoaderData` en Data mode.
- No hay guía oficial de loaders con caché externa.
- Las páginas de code-splitting, type-safety y SPA son solo de Framework mode.

### React Hook Form y resolvers

- No hay prosa sobre accesibilidad; `aria-invalid` y `role="alert"` solo salen en código.
- No vi la firma genérica de `useForm` ni fecha para v8 estable.
- El README de resolvers no explica `raw`, no trae guía de migración y no menciona `zod/mini`.

### Zod, React y TanStack Form

- El changelog de Zod no cita `z.flattenError`.
- La doc de React no dice nada sobre librerías de formularios.
- Las docs de TanStack Form no muestran versión.

### Testing Library y jest-dom

- No encontré versiones de React soportadas, ni versión de `@testing-library/dom`, ni parche de user-event.
- La intro de user-event no dice en prosa que sus APIs deban esperarse con `await`.
- La doc oficial de `waitFor` no habla de aserción única ni de efectos.
- El README de jest-dom no muestra el rango de `peerDependencies`.
- Los READMEs de los plugins de testing-library, jest-dom y playwright no dan versión mínima de ESLint.

### Vitest

- No encontré umbrales de coverage, ni si `workspace` fue eliminado, ni `environmentMatchGlobs`.
- No hay preferencia entre jsdom y happy-dom.
- No vi los defaults de `expect.poll`, ni citas de `vi.hoisted` o `vi.doMock`.
- No leí la guía de migración desde Jest.
- No comprobé el alcance del cambio de `toHaveTextContent` a igualdad estricta; no lo atribuyas a jest-dom.

### MSW y Playwright

- No sé si los imports desde la raíz `msw` siguen funcionando en v3.
- No hay recomendación oficial de `'error'` para requests sin handler.
- No encontré `server.boundary`, ni mínimo de TypeScript, ni prosa sobre compartir handlers entre navegador y Node.
- La página de integración con Vitest no trae código de setup.
- La página de best practices de Playwright no muestra versión.

## Cambios/sorpresas

### TanStack Query

- v5 (guía de migración): firma única de objeto; `onSuccess`/`onError`/`onSettled` eliminados de queries; `cacheTime` → `gcTime`; `loading` → `pending`, `isLoading` → `isPending`, `isInitialLoading` → `isLoading`; `keepPreviousData` → `placeholderData`; `useErrorBoundary` → `throwOnError`; `Hydrate` → `HydrationBoundary`; React 18 mínimo; `initialPageParam` obligatorio; hooks `useSuspense*`.
- Docs actuales, posteriores a 5.0: `queryClient.query()` e `infiniteQuery()` sustituyen a `fetchQuery`, `prefetchQuery` y `ensureQueryData`, ya deprecados.
- También nuevos: `staleTime: 'static'`, callbacks de mutación con `onMutateResult` y `context`, `mutationOptions`, y en el plugin `prefer-query-options`, `no-void-query-fn`, `mutation-property-order` y `flat/recommended-strict`.
- La guía oficial de testing sigue usando `nock`.

### Zustand

- v5: sin default exports; React 18 y TypeScript 4.5 mínimos; `use-sync-external-store` como peer; sin UMD ni ES5; `create` sin función de igualdad; selectores con salida inestable provocan bucle; `replace: true` exige estado completo; `persist` ya no guarda el estado inicial al crear el store.
- v5.1.0: `persist.rehydrate()` devuelve `Promise<void>`; `devtools` acepta `actionCreators`.

### React Router 8 (2026-06-17)

- `react-router-dom` eliminado; ESM-only; Node 22.22+, React 19.2.7+ y Vite 7+ (Framework).
- Middleware siempre activo; flags `v8_*` por defecto; campos `data` de `meta` eliminados; `hasErrorBoundary` eliminado.
- "If you are caught up on future flags, upgrading from React Router v7 is generally non-breaking."

### nuqs y Jotai

- nuqs: el adaptador v8 reexporta el v7; los de Remix y React Router v6 están deprecados (salen en nuqs@3); el de TanStack Router es experimental.
- Jotai v3: ESM-only; React 18, TypeScript 5.5 y Node 22.12+; `atomFamily` pasa a `jotai-family`; `loadable` y `useReducerAtom` eliminados.

### Formularios

- React Hook Form v8 sigue en beta (8.0.0-beta.5): `any` → `unknown`; en `useFieldArray`, `id` → `key` y desaparece `keyName`; `watch(callback)` eliminado en favor de `subscribe()`; `register`, `watch` y `getValues` dejan de tener referencia estable; `valueAsDate` vacío devuelve `null`.
- En React Hook Form v7 hay `validate` a nivel de formulario desde 7.72.0, que no corre si hay `resolver`.
- resolvers: v5 (2025-04-01) exige RHF 7.55+ e infiere input/output con `useForm<Input, Context, Output>`; v6 (2026-10-19) exige Effect v4; v7 (2026-10-31) exige `typebox` 1.x. Las notas de v6 y v7 no listan cambios para Zod.
- Zod 4: parámetro `error` único (`message` deprecado, `invalid_type_error` y `required_error` eliminados); formatos top-level; `.format()` y `.flatten()` deprecados; `.merge()` y `z.nativeEnum()` deprecados; `.strict()` y `.passthrough()` quedan como legacy; `.default()` aplica al tipo de salida y aparece `.prefault()`; `z.function()` ya no es schema; `z.record()` exige dos argumentos.
- React 19: `action` es la API preferida; la firma documentada es `const [state, dispatchAction, isPending] = useActionState(reducerAction, initialState, permalink?)`.

### Testing

- RTL 16: `@testing-library/dom` pasa a peer dependency.
- jest-dom 7 (2026-07-20): `@testing-library/dom` peer obligatorio, Node 22+, matchers `toContainAnyBy*`/`toContainOneBy*`. jest-dom 8 (2026-11-19): solo Vitest 5+.
- Vitest 4 (2025-10-22): Browser Mode deja de ser experimental; providers en paquetes separados (`@vitest/browser-playwright`).
- Vitest 5 (septiembre 2026):
  - Mocks: `clearMocks: true` por defecto; `vi.mock`/`vi.hoisted` fuera del nivel superior ya es error.
  - Aserciones: las asíncronas sin `await` fallan; `expect.poll` rechaza al agotar el timeout; `toThrow("")` acepta cualquier mensaje.
  - Config: proyectos inline heredan la raíz; no busca config en directorios padre; reportes en `.vitest`.
  - Eliminados: `test.sequential` y entrypoints como `vitest/coverage` y `vitest/reporters`.
  - Otros: fake timers mockean `Temporal`; `vite` deja de ser dependencia directa.
- MSW 3: Node 22+; exports movidos a `msw/http`, `msw/graphql`, `msw/ws`, `msw/sse`, `msw/utils/*`; `onUnhandledRequest` → `onUnhandledFrame` con callback `({ frame, defaults })`; evento `connection` → `websocket:connection`; `worker.stop()` asíncrono; doble `listen()` lanza; GraphQL link-first.
- La doc de Vitest sobre requests aún muestra `import { http, HttpResponse } from 'msw'` y `onUnhandledRequest: 'error'`, que es sintaxis de MSW 2.
