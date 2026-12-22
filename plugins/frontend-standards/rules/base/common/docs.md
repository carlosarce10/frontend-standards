---
# conjunto: common · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - 'docs/**'
  - '/*.md'
---

# Documentación y registros

## Dónde va cada documento

- En la raíz sólo va lo que buscan las herramientas y los agentes:
  `README.md`, `CLAUDE.md`, `AGENTS.md`, `PRODUCT.md` y `DESIGN.md`. Lo demás
  vive en `docs/`, y cada documento nuevo entra en `docs/README.md` en el mismo
  cambio.
- Nombres de archivo en inglés y contenido en español. Los registros van en
  mayúsculas (`ISSUES.md`) y las guías en kebab-case (`guides/card-design.md`).
- Un registro se cita por su nombre y su sección («DECISIONS → D-4»; un ADR,
  por su número: «ADR 0007»), y una ruta, completa.
- Lo normativo (`CLAUDE.md`, las rules, `DESIGN.md`) no lleva planes, ideas ni
  bitácora.

## Los registros

- **Decisiones:** van al registro que nombra el `CLAUDE.md` del proyecto: un
  ADR por decisión en su carpeta, o `DECISIONS.md`, una entrada `D-<n>` por
  decisión, que es el que vale si no nombra ninguno. Cada entrada nueva lleva
  la fecha, lo decidido, el porqué y lo descartado, con los encabezados del
  registro. No se vuelve a discutir sin una entrada nueva que la reemplace, y
  el código cita el ID en vez de repetir el porqué.
- **`TECH-DEBT.md`:** contadores que sólo pueden bajar, cada uno con el comando
  que lo mide. Los números se copian de la salida del comando, nunca se
  estiman. Quien salda un punto lo borra en el mismo cambio.
- **`ISSUES.md`:** lo que encuentres y no arregles en el cambio en curso entra
  en ese mismo cambio, en «Abiertos», con el siguiente número libre (un ID no
  se reutiliza):
  - Encabezado `### 🔴 I-<n> · <qué pasa>`; 🔴 rompe o bloquea, 🟡 molesta pero
    tiene salida.
  - Viñetas cortas: **Dónde**, **Qué pasa y cómo se reproduce**, **Qué se
    decidió** y **Ticket**, si lo hay.
  - Al resolverse, deja en «Resueltos» `- I-<n> · <título> — <commit>, AAAA-MM-DD`.
    Pasadas 30 líneas, las más viejas van a `docs/archive/ISSUES-<año>.md`.
- **`CHANGELOG.md`:** una entrada por integración en la rama principal, la más
  reciente arriba: `## AAAA-MM-DD · <qué> (<rama>)` y de 2 a 4 viñetas sobre qué
  cambia y para quién, con sus IDs. La escribe `/frontend-standards:ship` en la rama, antes
  de integrar. Al cerrar el año o al pasar de unas 300 líneas, lo anterior va a
  `docs/archive/CHANGELOG-<año>.md`.
