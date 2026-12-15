---
# conjunto: react-aria · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/*.{tsx,jsx}'
---

# React Aria Components

- **Diálogos, popovers, menús, pestañas, combobox, selects y fechas se
  construyen sobre React Aria Components**: traen el foco atrapado, Escape,
  la vuelta del foco y los roles de ARIA. No se escriben a mano.
- **Sólo la carpeta de UI importa la librería**; oxlint lo rechaza en
  cualquier otra. Cada pieza se envuelve allí una vez (`Dialog`, `Menu`,
  `DateField`) con las clases del sistema (`bem.md`), y el resto de la app usa
  el envoltorio.
- **El envoltorio expone props de la interfaz** (`title`, `onConfirm`), no las
  de React Aria. Si hace falta una prop nueva, se añade al envoltorio con su
  nombre.
- **El estado visual sale de los atributos que pone React Aria**
  (`[data-selected]`, `[data-disabled]`, `[data-pressed]`) en la hoja global,
  no de clases calculadas en JavaScript.
- **El foco visible se dibuja con `[data-focus-visible]`**, no con `:focus`,
  para que un clic con el ratón no lo encienda.
- **Un diálogo que confirma algo que no se deshace** abre con el foco en la
  opción que no hace nada, y al cerrar devuelve el foco a quien lo abrió.
  Ningún `autoFocus` en otro sitio rompe esa vuelta.
- **Un campo de React Aria dentro de un formulario de React Hook Form** va con
  `Controller` (`react-forms.md`).
- Al añadir o cambiar un envoltorio, se muestra con sus estados en la
  referencia viva de componentes, si el proyecto la tiene.
