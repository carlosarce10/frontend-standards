# Deuda de código

Contadores que sólo pueden bajar. Un cambio no sube ninguno, y quien salda un
punto lo borra aquí en el mismo cambio. Los números se copian de la salida del
comando, nunca se estiman.

## Contadores

| Contador                                           | Hoy   | Cómo se mide                                          |
| -------------------------------------------------- | ----- | ----------------------------------------------------- |
| Errores de tipos                                   | {{n}} | `npm run typecheck`                                   |
| Errores de ESLint                                  | {{n}} | `npm run lint`                                        |
| Errores de Stylelint                               | {{n}} | `npm run lint:styles`                                 |
| Excepciones `eslint-disable` y `stylelint-disable` | {{n}} | `grep -rE "(eslint\|stylelint)-disable" src \| wc -l` |

## Puntos abiertos

- {{Lo que se sabe que falta o está mal, con dónde y qué lo resolvería}}

## Evolución

- {{AAAA-MM-DD}}: línea base al adoptar `frontend-standards`.
