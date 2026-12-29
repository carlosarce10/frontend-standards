---
# conjunto: react · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/*.{tsx,jsx}'
  - '**/use*.{ts,js}'
---

# Hooks y efectos

- **Los hooks se llaman arriba**, nunca dentro de un `if`, de un bucle ni
  después de un `return`, y con todas sus dependencias declaradas. Lo exige
  oxlint. Una dependencia que sobra se quita cambiando el código, nunca
  callando la regla.
- **Un efecto sólo sincroniza con algo de fuera de React**: una suscripción,
  el foco, el DOM de una librería, un temporizador. Antes de escribir uno:
  - lo que se calcula de props o de estado se calcula al renderizar;
  - lo que provoca una acción de la persona (enviar, navegar, avisar) va en
    su manejador de evento;
  - los datos del servidor vienen de la caché de consultas (`react-data.md`, si está);
  - una fuente externa con suscripción se lee con `useSyncExternalStore`.

  oxlint rechaza el `setState` directo dentro de un efecto y el estado
  derivado que se guarda desde uno.

- **Cada efecto deshace lo que abre** en su limpieza (listeners,
  temporizadores, observadores, peticiones con `AbortController`) y aguanta el
  doble montaje de `StrictMode`, que se queda activo. Un `AbortError` es una
  cancelación esperada, no un error que se muestra.
- **Lo que un efecto lee sin reaccionar** (la última versión de un callback que
  llega por props) va con `useEffectEvent`, que no entra en las dependencias.
  No sirve para callar la regla de dependencias.
- **Un hook propio** se llama `useAlgo`, vive en `useAlgo.ts` y resuelve un caso
  concreto (`useOrderFilters`), no un momento del ciclo de vida (`useMount`,
  `useEffectOnce`). Una función que no llama a ningún hook no lleva `use`.
- **Un hook devuelve lo justo**: un valor, una tupla corta o un objeto con
  nombre; no el resultado entero de otro hook para que el componente lo
  desarme.
- Los errores de los manejadores y del código asíncrono se manejan ahí mismo:
  un error boundary sólo captura los del render.
