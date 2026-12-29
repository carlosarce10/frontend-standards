---
# conjunto: forms · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/*{Form,Field,Input,Filter,Search,Login,Editor,Step,Dialog,Modal,Page,View}*.{vue,tsx,jsx,svelte}'
  - '**/*-{form,field,input,filter,search,login,editor,step,dialog,modal,page,view}.{vue,tsx,jsx,svelte}'
  - '**/{forms,pages,views}/**/*.{vue,tsx,jsx,svelte}'
---

# Formularios

- Cada campo lleva su etiqueta visible. El `placeholder` sólo da un ejemplo,
  nunca sustituye a la etiqueta.
- Cada campo se valida con las reglas compartidas del proyecto antes de enviar,
  y el backend, si lo hay, vuelve a validar. El error sale junto al campo y dice cómo
  corregirlo.
- Enter envía el formulario; el botón principal es `type="submit"`.
- Una pista que hay que leer siempre va visible bajo el campo, y un contador de
  caracteres también. Un campo no reserva el hueco de un mensaje que no tiene.
- Una fecha se pide con el campo de fecha de la casa: se escribe (dd/mm/aaaa) o
  se elige en su calendario, nunca con `type="date"`. Viaja como día local
  `AAAA-MM-DD` y se muestra formateada («30 nov 2026»), nunca en ISO.
- Un importe se escribe en la unidad de la moneda y viaja en centavos enteros.
- Un buscador filtra mientras se escribe: desde 2 caracteres y 350 ms después
  de la última tecla. Enter busca de inmediato y la «x» vacía el campo y vuelve
  a la lista completa. Los demás filtros se aplican al cambiar y vuelven a la
  primera página.
- Las listas de lo que se puede dar de baja arrancan en «Activos».
- Un formulario largo se parte en pasos y enseña cuáles faltan.
