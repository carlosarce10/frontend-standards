# Estrategia de pruebas — {{nombre del proyecto}}

> **Estado:** borrador · **Última revisión:** {{AAAA-MM-DD}} · **Responsable:** {{nombre}}
>
> Este archivo es la fuente de verdad sobre cómo se prueba este proyecto. Lo leen las personas y los agentes de IA antes de escribir, cambiar o borrar pruebas. Si una rule de `.claude/rules/` dice otra cosa, manda este archivo.

---

## 0. Cómo usar este archivo

1. **Llenar el contexto** (sección 2). Lo llena una persona que conoce el proyecto.
2. **Responder el diagnóstico** (`docs/TESTING-DIAGNOSIS.md`). `/frontend-standards:test-strategy` responde lo que le toca a la IA (su Anexo A). Cada pregunta dice quién la responde:
   - 🤖 **IA**: se responde leyendo el código o la configuración, o corriendo comandos. Siempre con evidencia (ruta, comando, salida).
   - 👤 **Humano**: es un juicio de negocio, de equipo o de prioridades. La IA no la responde; solo propone preguntas más concretas para que la persona conteste rápido.
   - 🤝 **Mixta**: la IA trae los datos y una persona decide.
3. **Fijar las decisiones** (sección 4) a partir de las respuestas. Requieren aprobación humana.
4. **Aplicar las reglas** (sección 5) en cada prueba nueva.
5. **Revisar este archivo** cada vez que un bug llegue a producción (P3) o cuando cambie el stack.

---

## 1. Objetivo

Máxima confianza por minuto de CI y por hora de mantenimiento. Toda decisión de pruebas sirve a uno de estos cuatro fines:

| Fin                  | Se nota cuando…                                   |
| -------------------- | ------------------------------------------------- |
| Detectar bugs reales | Bajan los bugs que llegan a producción            |
| Feedback rápido      | El PR se valida en minutos, no en horas           |
| Mantenimiento barato | Un refactor no rompe decenas de pruebas           |
| Sin falsas alarmas   | Nadie vuelve a correr el CI "a ver si ahora pasa" |

---

## 2. Contexto del proyecto `👤`

| Campo                             | Valor                                                             |
| --------------------------------- | ----------------------------------------------------------------- |
| Qué hace el producto (1–2 líneas) | {{ }}                                                             |
| Usuarios principales              | {{ }}                                                             |
| Stack frontend                    | {{p. ej. Vue 3 + Pinia + Vite / React + React Router + Vite}}     |
| Lenguaje y tipos                  | {{JS sin tipos / JS + JSDoc `@ts-check` / TypeScript}}            |
| Backend                           | {{¿Lo controla este equipo? ¿Hay especificación OpenAPI?}}        |
| Autenticación                     | {{p. ej. SSO, JWT, sesión}}                                       |
| Ambientes disponibles             | {{local / dev / QA / staging}}                                    |
| CI                                | {{herramienta y archivo de configuración}}                        |
| Pruebas que ya existen            | {{herramientas y capas, sin contarlas: el número lo da la suite}} |
| Flujos que no pueden fallar       | {{ }}                                                             |

---

## 3. Diagnóstico

Las 16 preguntas (P1 a P16), con su respuesta y su evidencia, están en `docs/TESTING-DIAGNOSIS.md`. Es la foto de un día: las decisiones de abajo citan su P#, y al escribir una prueba no hace falta leerlo.

---

## 4. Decisiones `🤝 requiere aprobación`

### 4.1 Forma de la suite

- [ ] **Pirámide:** mucha lógica de negocio. La mayoría de pruebas son unitarias.
- [ ] **Trofeo:** un frontend que conecta componentes, store y API con poca lógica propia. La mayoría de pruebas son de integración.
- [ ] **Panal:** muchos servicios que se comunican. La mayoría son de integración por servicio, más contratos.
- [ ] **Empezar arriba y bajar:** legacy sin puntos de inyección. Primero e2e como red de seguridad, y se baja de capa al refactorizar.

**Elegida:** _pendiente_ · **Por qué (citar P#):**

### 4.2 Capas

| Capa        | Qué prueba                                                         | Herramienta                                                  | Dónde vive                   |
| ----------- | ------------------------------------------------------------------ | ------------------------------------------------------------ | ---------------------------- |
| Estática    | Errores de sintaxis, tipos, malas prácticas                        | {{linter del proyecto}} + {{JSDoc `@ts-check` / TypeScript}} | Configuración                |
| Unitaria    | Utilidades, composables o hooks, stores, transformaciones de datos | Vitest                                                       | `*.test.js` junto al archivo |
| Integración | Componente montado con el store real y la red simulada             | Vitest + Testing Library + MSW                               | {{ }}                        |
| E2E         | Recorridos críticos en un navegador real                           | Playwright                                                   | `e2e/`                       |

### 4.3 Pipeline

| Etapa        | Qué corre                                             | Comando sugerido                                                                 | Presupuesto (P9)           |
| ------------ | ----------------------------------------------------- | -------------------------------------------------------------------------------- | -------------------------- |
| Local        | Pruebas relacionadas con lo que editas                | `vitest` (modo watch)                                                            | {{ }} (sugerido: segundos) |
| Pre-commit   | Lint + pruebas relacionadas con los archivos en stage | lint-staged → `vitest related --run`                                             | {{ }} (sugerido: < 30 s)   |
| PR           | Lint, unitarias e integración afectadas, e2e `@smoke` | `vitest run --changed origin/main` · `playwright test --grep @smoke --shard=1/N` | {{ }} (sugerido: < 10 min) |
| Merge a main | Suite completa                                        | `vitest run` · `playwright test`                                                 | {{ }}                      |
| Nocturna     | E2E completo, mutation testing en módulos críticos    | `playwright test` · `npx stryker run`                                            | Sin límite estricto        |

**Notas importantes:**

- `--changed` y `related` siguen los imports **estáticos**. Un `import()` dinámico, como las rutas lazy del router, puede quedar fuera. Por eso la suite completa corre al hacer merge.
- Las pruebas e2e no importan los componentes de la app, así que seleccionarlas por cambios casi no sirve. Se seleccionan por etiquetas.
- En CI, `--changed origin/main` necesita que el checkout traiga la rama base. En GitHub Actions eso es `fetch-depth: 0`.
- El modo watch es para personas: un agente corre `vitest related --run <archivos>`, porque el modo interactivo bloquea su terminal.

### 4.4 Recorridos e2e críticos

| Recorrido        | Por qué es crítico (P1) | Etiqueta            |
| ---------------- | ----------------------- | ------------------- |
| {{p. ej. login}} | {{ }}                   | `@critico` `@smoke` |
| {{ }}            | {{ }}                   | `@critico`          |

### 4.5 Umbrales

- Cobertura de ramas sobre el diff del PR: {{ }} %
- Mutation score en módulos críticos: {{ }} %. Módulos: {{ }}
- Tasa máxima de pruebas inestables: {{ }} %

> Los umbrales guían, no son la meta. Si se persigue un número, se escriben pruebas para inflarlo.

### 4.6 Política de pruebas inestables

1. **Se detecta:** la prueba falla y pasa sin que cambie el código.
2. **Se aparta** con la etiqueta `@cuarentena`, un dueño y una fecha límite.
3. **Se arregla o se borra** antes de esa fecha. No se reintenta en silencio: los reintentos ocultan bugs reales de concurrencia.

---

## 5. Reglas para escribir pruebas (siempre aplican)

**Qué se prueba**

1. El comportamiento observable, lo que ve o recibe quien usa el código. No los detalles internos.
2. **Las assertions salen del comportamiento esperado** (criterio de aceptación, ticket, especificación o una persona), no de leer el código actual. Si el código hace algo distinto a lo esperado, se reporta como posible bug. Nunca se ajusta la prueba al código.
3. Un comportamiento por prueba, y el nombre lo describe: `muestra un error cuando la API responde 500`.
4. En gráficas se prueba la transformación de datos, no los píxeles del canvas.

**Mocks**

5. Se simula en el límite de la red con MSW. Los módulos propios no se simulan. Excepciones: lo no determinista (reloj, valores aleatorios) y los SDKs de terceros sin modo de prueba.
6. Los datos simulados salen de factories que respetan el contrato del backend (P8).

**Selectores**

7. Se usa `getByRole`, `getByLabelText` o `getByText`. `data-testid` solo si no hay alternativa accesible. Nunca clases CSS ni la estructura del DOM.

**Determinismo**

8. Reloj falso para fechas y temporizadores, y zona horaria fija en el script de pruebas. Nada de esperas fijas (`sleep`, `waitForTimeout`): se espera una condición.
9. Cada prueba crea sus propios datos y no depende del orden de ejecución.

**E2E**

10. La sesión se inicia una vez y se reutiliza (`storageState`). Los datos se preparan por API, no por la interfaz.
11. Etiquetas: `@smoke` corre en cada PR, `@critico` marca los recorridos de 4.4 y `@cuarentena` las pruebas apartadas.
12. Traza, captura y video se guardan solo cuando la prueba falla.

**Disciplina**

13. Toda prueba nueva se ve fallar al menos una vez: se rompe el comportamiento a propósito, se confirma el rojo y se revierte.
14. Nunca se borra, se salta ni se debilita una prueba para que el CI pase. Si estorba, se discute.

---

## 6. Métricas

| Métrica                                               | Línea base | Meta  |
| ----------------------------------------------------- | ---------- | ----- |
| Tiempo del PR (p50 / p90)                             | {{ }}      | {{ }} |
| Tasa de pruebas inestables                            | {{ }}      | {{ }} |
| Bugs en producción, por capa donde debieron atraparse | {{ }}      | {{ }} |
| Mutation score en módulos críticos                    | {{ }}      | {{ }} |
| Tiempo para diagnosticar una falla                    | {{ }}      | {{ }} |

---

## 7. Instrucciones para agentes de IA

- Lee las secciones 4 y 5 antes de escribir o cambiar pruebas.
- No respondas las preguntas marcadas 👤. Si una está pendiente y afecta tu tarea, pregunta antes de asumir.
- Responde las 🤖 y tu parte de las 🤝 siempre con evidencia y nivel de certeza. Si no encontraste evidencia, dilo; no lo deduzcas.
- No modifiques la sección 4 sin aprobación explícita. Propón el cambio y di qué respuesta del diagnóstico lo justifica.
- Si el código contradice el comportamiento esperado, detente y repórtalo (regla 2).
- Al entregar pruebas, indica qué comportamiento cubren, qué no cubren, qué supusiste y la evidencia de que fallan cuando el comportamiento se rompe (regla 13).
