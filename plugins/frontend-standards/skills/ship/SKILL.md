---
name: ship
description: Cierra un cambio de la verificación a la rama principal (comprobaciones, commits por tema, push, CI e integración), con confirmación explícita en cada paso que sale de la máquina. Úsala cuando pidan commitear, subir, integrar, mergear o «ship» un cambio. No sirve para decidir qué cambiar ni para desplegar a producción.
---

# Cerrar un cambio

Lleva un cambio ya hecho hasta la rama principal. La sección Git y «Antes de dar
por terminado un cambio» del `CLAUDE.md` del proyecto mandan: dicen la rama
principal, el modelo de ramas, qué se verifica y qué hace el CI. Si algo de aquí
choca con ellas, gana el `CLAUDE.md`.

## Pasos

1. **Rama.** `git branch --show-current`. Si estás en la principal, crea la rama
   que pida el `CLAUDE.md` (`feat/…`, `fix/…`) antes de commitear. Otra sesión
   pudo cambiar de rama en esta carpeta: vuelve a comprobarlo justo antes de
   cada commit.
2. **Verificación.** Corre completo «Antes de dar por terminado un cambio». Lo
   que no puedas comprobar (mirarlo en el navegador, por ejemplo) se dice; no se
   da por hecho.
3. **Qué entra.** `git status` y `git diff --stat`. Separa por tema y propón un
   commit por tema en Conventional Commits, sólo el asunto y sin líneas de
   atribución. Deja fuera lo que no hiciste en esta tarea, y dilo. Si vas a
   integrar, la entrada de `docs/CHANGELOG.md` es un commit más, con el formato
   de `.claude/rules/docs.md`.
4. **Confirmación.** Enumera los commits y pregunta. Confirmar es que la persona
   lo diga ahora y sobre estos cambios; no lo es un «sigue», un permiso
   anterior ni el CI en verde. Push e integración llevan la suya, salvo que la
   persona los incluya al confirmar.
5. **Commit.** Añade sólo los archivos de cada tema. Si el pre-commit falla,
   arregla la causa y vuelve a commitear; nunca `--no-verify`.
6. **Push y CI.** Sube la rama. Si el repo tiene CI, espera a que termine
   (`gh run list`, `gh run watch`) y no sigas en rojo: lee el log, arregla y
   vuelve al paso 2.
7. **Integrar**, si la persona lo pidió. Si el proyecto integra por PR (lo dice
   su `CLAUDE.md`), abre el PR con `gh pr create` y para ahí. Con squash, el
   título del PR es el asunto del commit que queda en la principal: va en
   Conventional Commits, como un commit. Un commit que sólo reformatea va en su
   propio PR, y su SHA entra en `.git-blame-ignore-revs` en el siguiente,
   leído de la principal después de integrar: el de la rama no está en ella
   (E-43). Si no:
   - `git fetch` y, en la principal, `git merge --ff-only origin/<principal>`;
   - revisa lo que entró en la principal desde que saliste: archivos tocados
     por los dos lados y código que choque con las reglas;
   - `git merge --no-ff --no-commit <rama>`. Si la principal no se movió, el
     árbol es el que ya pasó el CI; si se movió, repite el paso 2 sobre el
     resultado;
   - cierra con `merge: <qué>`, sube y espera el CI de la principal.
8. **Reporte.** Commits con su SHA, estado del CI y las ramas que quedan. Una
   rama remota no se borra sin que la persona lo pida.

## Qué no hacer

- `push --force`, `--no-verify` o reescribir historia ya subida.
- Subir un techo del CI o apagar una regla para que algo pase.
- Desplegar a producción: no es parte de esta skill.
