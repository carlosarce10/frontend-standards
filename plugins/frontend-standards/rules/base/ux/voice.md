---
# conjunto: ux · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/*.{vue,tsx,jsx,svelte}'
  - '**/{locales,i18n,messages}/**'
---

# Voz y textos

- Español claro y directo, de tú, sin i18n salvo que `PRODUCT.md` lo pida.
- Un botón es un verbo con su objeto: «Abrir caja», «Registrar abono».
- Un error dice qué pasó y, si se puede, qué hacer. Nunca culpa a la persona ni
  enseña texto técnico.
- Un vacío dice por qué está vacío y cómo llenarlo.
- Las fechas, horas, importes y números se muestran con los formateadores
  compartidos del proyecto, nunca crudos ni en ISO. Una fecha de calendario
  (sin hora) no se convierte de zona horaria.
- Los textos propios de la librería de componentes (paginación, «sin datos»)
  salen de su traducción oficial; no se traducen a mano en cada uso.
- El título dice dónde está la persona, y la descripción, en una línea, para
  qué sirve la pantalla.
