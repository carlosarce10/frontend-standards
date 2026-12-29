---
name: sync-rules
description: Lleva a un proyecto las rules del plugin frontend-standards (rules/base) de los conjuntos que declara su .claude/standard.json, a .claude/rules/. Úsala cuando pidan actualizar, sincronizar o traer las rules base, o adoptar una versión nueva de frontend-standards. No sirve para cambiar una regla, que se cambia en rules/base del plugin.
---

# Sincronizar las rules base

Copia a `.claude/rules/` del proyecto las rules de los conjuntos que declara
`reglas` en su `.claude/standard.json`, desde
`${CLAUDE_PLUGIN_ROOT}/rules/base/`. Los conjuntos que hay, con lo que cubre
cada uno, los lista `conjuntos` en `rules/base/standard.json`. De quién
es cada rule lo dice su cabecera, `# conjunto: <c>`. Las de un conjunto que la
base no trae (las propias del proyecto, como `skin.md` con `# conjunto:
project`) no se tocan.

## Pasos

1. Comprueba que estás en la raíz de un repo con `.claude/standard.json` y
   `"estandar": "frontend-standards"`. Si no lo tiene, para: el repo no sigue
   el estándar y adoptarlo es otro trabajo (`/frontend-standards:adopt`). Si el
   archivo es de otro estándar, `sync.mjs` se niega: no le añadas la marca para
   forzarlo.
2. Comprueba la rama (`git branch --show-current`) y que el working tree esté
   limpio. Si no lo está, pregunta antes de seguir.
3. Mira qué cambiaría, sin escribir nada:
   `node "${CLAUDE_PLUGIN_ROOT}/skills/sync-rules/sync.mjs"`
4. Revisa el informe:
   - **Choques:** una rule del proyecto se llama igual que una de la base pero es
     de otro conjunto. No se pisa: dilo y pregunta si se renombra la del
     proyecto.
   - **Actualizadas:** mira el diff de cada una con la base
     (`diff -u .claude/rules/<rule>.md "${CLAUDE_PLUGIN_ROOT}/rules/base/<conjunto>/<rule>.md"`).
     Si el diff deshace un cambio hecho a mano en el proyecto, dilo: ese cambio
     va al plugin o se pierde. Si una regla nueva pide algo que el código aún no
     hace (un componente, un token, un script), para: adoptarla pide antes ese
     cambio de código.
   - **Sobrantes:** rules de un conjunto de la base que la base ya no le da al
     proyecto. No se borran solas: pregunta. Si el informe dice que una **cambió
     de conjunto**, no es que sobre: si `detect.mjs` da el nuevo, propón añadirlo
     a `reglas` antes de aplicar, y la rule se actualiza en su sitio. Sólo si el
     proyecto no lo usa se propone borrarla.
   - **Contradicciones:** si una rule nueva o actualizada contradice una propia
     del proyecto, manda la propia. Propón su entrada en el registro de
     decisiones, con las dos rules nombradas.
   - **Conjuntos nuevos:** corre `node "${CLAUDE_PLUGIN_ROOT}/skills/adopt/detect.mjs"`.
     Si da un conjunto que `reglas` no declara (el proyecto empezó a usar React
     Hook Form o Sass, o ya tiene formularios o pide datos), propón añadirlo, y
     quita de `CLAUDE.md` que falta. Si la persona va a escribir el primer
     formulario o la primera petición, añádelo aunque `detect.mjs` no lo dé. Si es `bemit`, propón
     también encender `CONFIG.bemit` en la configuración de Stylelint.
5. Si todo está bien, aplica:
   `node "${CLAUDE_PLUGIN_ROOT}/skills/sync-rules/sync.mjs" --aplicar`
   (con `--borrar-sobrantes` sólo si se acordó). Sube la `version` de
   `.claude/standard.json` a la de la base.
6. Formatea `.claude/standard.json` si cambió:
   `npx prettier --write .claude/standard.json`. Las rules no: llegan tal cual
   de la base (E-27). Si `.claude/rules/` no está en `.prettierignore`, propón
   añadirlo.
7. Verifica como el CI del proyecto:
   - `test "$(wc -l < CLAUDE.md)" -le 200`;
   - cada `.claude/rules/*.md` con `paths:` en sus primeras 20 líneas;
   - lo que pida «Antes de dar por terminado un cambio» del `CLAUDE.md`.
8. Resume qué rules cambiaron y por qué (la versión anterior y la nueva, y su
   entrada en el `CHANGELOG` del plugin). Sin commit hasta que se confirme.

## Qué no hacer

- Editar en el proyecto una rule que viene de la base: el cambio se pierde en la
  siguiente sincronización. Se cambia en `rules/base/` del plugin.
- Formatear las rules base con el Prettier del proyecto: la siguiente
  sincronización las vería distintas de la base.
- Sincronizar en un repo sin `.claude/standard.json` de este estándar.
- Borrar una rule sin preguntar.
