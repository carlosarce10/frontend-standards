---
# conjunto: vue · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/{service,services,queries,plugins}/**'
---

# Servicios y datos

- Hay una sola instancia del cliente HTTP, la que nombra `CLAUDE.md`, con la
  sesión y el manejo del 401. Un componente o un store nunca importa `axios`; lo
  rechaza ESLint.
- Las llamadas de un módulo van en su `services/`, tipadas con sus `types/`. Lo
  que usan dos módulos va en la capa compartida.
- Lo que se pide con caché va en `queries/` del módulo, con Pinia Colada sobre
  el servicio. Después de guardar, se invalida la consulta afectada.
- Los errores pasan por el traductor del proyecto (`utils/errors.ts`), que da el
  mensaje del backend, el de por defecto o uno genérico en español; nunca el
  texto de Axios.
- La lógica de datos (resolver nombres, filtrar, ordenar) va en el backend
  cuando se puede. La pantalla no reconstruye lo que la API puede devolver
  resuelto.
- Toda variable `VITE_*` acaba en el bundle, así que ningún secreto va en las
  variables del front.
