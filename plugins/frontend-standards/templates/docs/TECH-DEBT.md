# Deuda de código

Contadores que sólo pueden bajar. Un cambio no sube ninguno, y quien salda un
punto lo borra aquí en el mismo cambio. Los números se copian de la salida del
comando, nunca se estiman.

## Contadores

| Contador                                           | Hoy   | Cómo se mide                                                                |
| -------------------------------------------------- | ----- | --------------------------------------------------------------------------- |
| Errores de tipos                                   | {{n}} | `npm run typecheck`                                                         |
| Errores del linter                                 | {{n}} | `npm run lint`                                                              |
| Errores de Stylelint                               | {{n}} | `npm run lint:styles`                                                       |
| Archivos sin formato                               | {{n}} | `npm run format:check`                                                      |
| Archivos pendientes de formato (`.prettierignore`) | {{n}} | `sed -n '/^# Sin formatear todavía/,/^$/p' .prettierignore \| grep -c '^/'` |
| Código muerto: archivos, exports y dependencias    | {{n}} | `npm run lint:dead`                                                         |
| Deuda de `bemit`, si quedó como contador           | {{n}} | `npm run lint:styles:bemit`                                                 |
| Excepciones `*-disable` del linter y de Stylelint  | {{n}} | `grep -rE "(eslint\|oxlint\|stylelint)-disable" src \| wc -l`               |

## Puntos abiertos

- {{Lo que se sabe que falta o está mal, con dónde y qué lo resolvería}}

## Evolución

- {{AAAA-MM-DD}}: línea base al adoptar `frontend-standards`.
