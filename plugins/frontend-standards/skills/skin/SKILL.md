---
name: skin
description: Define o actualiza la piel visual de un proyecto (colores por rol en tema claro y oscuro, tipografía, escala, radios, sombras y movimiento) y comprueba su contraste. Escribe los tokens, DESIGN.md y la rule propia .claude/rules/skin.md. Úsala para dar identidad a un proyecto, cambiar su marca o revisar su contraste.
---

# Piel del proyecto

Las rules de `frontend-standards` hablan de roles (acción, estructura, destacado, estado,
neutros). La piel liga cada rol a un token del proyecto. Plantillas:
`${CLAUDE_PLUGIN_ROOT}/templates/DESIGN.md` y
`${CLAUDE_PLUGIN_ROOT}/templates/skin.md`.

## Pasos

1. **Parte del contexto.** Lee `PRODUCT.md`. Si no existe, haz antes
   `/frontend-standards:product`: la letra mínima, el objetivo táctil y los temas salen de
   ahí.
2. **Reúne la marca.** Pide o busca en el repo el logo, los colores, las
   tipografías, el manual de identidad y las referencias. Si no hay marca,
   propón dos o tres direcciones cortas (una frase y cinco colores cada una) y
   deja que elija antes de seguir.
3. **Arma los roles para los dos temas:**
   - Acción: un solo color de acción. Lo secundario es ese color en tonal.
   - Estructura: el menú, la barra y el marco.
   - Destacado: para la cifra que más importa. Puede ser la acción o un color
     propio.
   - Estado: éxito, aviso, error e información, legibles como texto y como
     icono.
   - Neutros: los alfas del color de texto (0.87, 0.7, 0.6, 0.38, 0.12, 0.05),
     sin grises sueltos.
   - Series de gráficas: de 2 a 6, en orden fijo, distinguibles también con
     daltonismo.
     En el tema oscuro, los tonos de marca se aclaran y su texto `on-*` pasa a
     oscuro si hace falta.
4. **Comprueba el contraste** antes de escribir nada. Arma
   `docs/contrast-pairs.json` con cada texto sobre su fondo, en los dos temas:
   el `on-*` sobre su color, la acción y el destacado sobre la superficie, cada
   alfa de texto sobre la superficie y el fondo, y los estados como texto (4.5)
   y como icono (3). Corre:
   `node "${CLAUDE_PLUGIN_ROOT}/skills/skin/contrast.mjs" --pairs docs/contrast-pairs.json`
   Un par que no llega se ajusta (más oscuro o más claro, otro alfa), nunca se
   quita de la lista.
5. **Escribe los tokens** en el único archivo de color del proyecto (el tema de
   la librería de componentes, si la hay, o la hoja de `settings/`), y en
   estilos, la hoja de `settings/` con las familias por rol (`--font-display`,
   `--font-body`; el nombre, entre comillas: `'Inter', sans-serif`), la escala
   de letra (`--font-size-*`), el espacio (`--space-*`), los radios
   (`--radius-*`), las sombras (`--shadow-*`, si la piel las usa) y el
   movimiento (`--motion-*`). Si la piel no tiene un token (un segundo acento,
   sombras) y el preset del linter del stack puede vetarlo, ponlo en su
   `CONFIG` (en el de Vue, `forbiddenThemeColors` o
   `allowElevation` de `eslint.config.js`).
6. **Escribe `DESIGN.md`** con los mismos valores en su front matter, la tabla de
   roles, los componentes de la casa con su nombre en este proyecto y el
   resultado del contraste.
7. **Escribe `.claude/rules/skin.md`** desde la plantilla: cómo se aplica cada
   rol aquí, en frases que se puedan seguir sin abrir `DESIGN.md`.
8. **Revisa** con los scripts de lint del proyecto, el del código y el de los
   estilos (`npm run lint` y `npm run lint:styles`, o como se llamen ahí), y
   mira una pantalla real en los dos temas (`/frontend-standards:review-screen`).

## Qué no hacer

- Escribir un valor de color fuera del archivo de tokens.
- Dar por buena una piel con un par por debajo de su mínimo.
- Copiar la identidad de otra marca o producto existente.
