---
# conjunto: vue · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/{store,stores}/**'
---

# Stores (Pinia)

- Los stores son setup stores: `defineStore(id, () => { … })`.
- Antes que un store, estado local en la página. Un store se justifica si
  varios componentes comparten el estado o si tiene que sobrevivir a la
  navegación.
- En el nivel global sólo va lo de toda la app: sesión, preferencias y tema. Lo
  de un módulo va en su `stores/` y no se importa desde otro módulo.
- Se persiste lo mínimo: el usuario de la sesión y las preferencias. Precios,
  saldos y existencias se piden siempre al backend.
- Al cerrar sesión o cambiar de cuenta, todo store con datos del usuario se
  limpia solo, y la caché de consultas también.
- Un store guarda nombres de token, nunca un color resuelto. El color se
  resuelve en un `computed`; si no, se congela el tema de ese momento.
- Los stores llaman a servicios y no usan el cliente HTTP directamente.
