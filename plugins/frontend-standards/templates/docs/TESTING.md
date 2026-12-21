# Estrategia de pruebas — {{nombre del proyecto}}

> **Estado:** borrador · **Última revisión:** {{AAAA-MM-DD}} · **Responsable:** {{nombre}}
>
> Este archivo es la fuente de verdad sobre cómo se prueba este proyecto. Lo leen las personas y los agentes de IA antes de escribir, cambiar o borrar pruebas. Si una rule de `.claude/rules/` dice otra cosa, manda este archivo.

---

## 0. Cómo usar este archivo

1. **Llenar el contexto** (sección 2). Lo llena una persona que conoce el proyecto.
2. **Responder el diagnóstico** (sección 3). `/frontend-standards:test-strategy` responde lo que le toca a la IA (Anexo A). Cada pregunta dice quién la responde:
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

| Campo                             | Valor                                                         |
| --------------------------------- | ------------------------------------------------------------- |
| Qué hace el producto (1–2 líneas) | {{ }}                                                         |
| Usuarios principales              | {{ }}                                                         |
| Stack frontend                    | {{p. ej. Vue 3 + Pinia + Vite / React + React Router + Vite}} |
| Lenguaje y tipos                  | {{JS sin tipos / JS + JSDoc `@ts-check` / TypeScript}}        |
| Backend                           | {{¿Lo controla este equipo? ¿Hay especificación OpenAPI?}}    |
| Autenticación                     | {{p. ej. SSO, JWT, sesión}}                                   |
| Ambientes disponibles             | {{local / dev / QA / staging}}                                |
| CI                                | {{herramienta y archivo de configuración}}                    |
| Tiempo actual del pipeline de PR  | {{ }}                                                         |
| Pruebas que ya existen            | {{herramientas y cantidad aproximada}}                        |
| Flujos que no pueden fallar       | {{ }}                                                         |

---

## 3. Diagnóstico

Cada respuesta usa este formato:

- **Respuesta:** concreta, sin relleno.
- **Evidencia:** ruta de archivo, comando y su salida, ticket o persona que lo confirmó.
- **Certeza:** alta · media · baja, y por qué.

### Riesgo

#### P1 · ¿Qué falla le cuesta más al usuario o al negocio si llega a producción? `👤`

_Optimiza:_ priorizar por riesgo, no por cobertura.

- **Respuesta:** _pendiente_
- **Evidencia:**
- **Certeza:**

#### P2 · ¿Dónde han salido los bugs de verdad? `🤝`

_Optimiza:_ poner pruebas donde el riesgo ya está demostrado.
_Cómo:_ la IA cruza los archivos con más cambios en los últimos meses (Anexo B) con su tamaño y complejidad, y revisa el gestor de tickets. Las personas agregan los incidentes que no quedaron registrados.

- **Respuesta:** _pendiente_
- **Evidencia:**
- **Certeza:**

#### P3 · Cuando un bug llegó a producción, ¿en qué capa debió atraparse y por qué no lo hizo? `🤝`

_Optimiza:_ saber si la arquitectura de pruebas funciona o solo existe.
_Cómo:_ la IA lista los bugs de producción del gestor de tickets (si están etiquetados) y propone la capa. Una persona confirma la causa.

- **Respuesta:** _pendiente_
- **Evidencia:**
- **Certeza:**

### Diseño y límites

#### P4 · ¿Qué parte es lógica pura y qué parte solo conecta piezas? `🤖`

_Optimiza:_ mandar cada cosa a la capa más barata que la cubra.
_Cómo:_ clasificar los módulos de `src/`. Lógica: utilidades, composables o hooks, stores, transformaciones de datos. Conexión: vistas, layouts y wrappers de librerías.

- **Respuesta:** _pendiente_
- **Evidencia:**
- **Certeza:**

#### P5 · Si refactorizo sin cambiar el comportamiento, ¿cuántas pruebas se rompen? `🤖`

_Optimiza:_ menos falsas alarmas.
_Cómo:_ buscar en las pruebas existentes accesos a detalles internos: la instancia del componente (`wrapper.vm`), espías sobre métodos internos, snapshots grandes de HTML y selectores por clase CSS.

- **Respuesta:** _pendiente_
- **Evidencia:**
- **Certeza:**

#### P6 · Si meto un bug a propósito, ¿cuántas pruebas fallan? `🤖`

_Optimiza:_ detectar pruebas decorativas.
_Cómo:_ correr mutation testing (Stryker) en 1 o 2 módulos críticos. La versión manual: cambiar una condición, correr las pruebas y revertir.

- **Respuesta:** _pendiente_
- **Evidencia:**
- **Certeza:**

#### P7 · ¿Qué se simula y a qué nivel? `🤖`

_Optimiza:_ que los mocks no mientan.
_Cómo:_ auditar los `vi.mock` / `jest.mock` sobre módulos propios frente a la simulación de red con MSW (Anexo B). Reportar cuáles rompen la regla 5.

- **Respuesta:** _pendiente_
- **Evidencia:**
- **Certeza:**

#### P8 · ¿Quién garantiza que el contrato con el backend no cambió? `🤝`

_Optimiza:_ que los datos simulados sigan siendo fieles al backend real.
_Cómo:_ la IA revisa si existe un esquema OpenAPI o JSON Schema y si los mocks se validan contra él. Una persona define quién es dueño del contrato y cómo se avisan los cambios.

- **Respuesta:** _pendiente_
- **Evidencia:**
- **Certeza:**

### Velocidad del feedback

#### P9 · ¿Cuánto puede esperar quien recibe el resultado en cada etapa? `👤`

_Optimiza:_ tener un presupuesto de tiempo por etapa.
_Cómo:_ llenar la columna "Presupuesto" de la tabla 4.3.

- **Respuesta:** _pendiente_
- **Evidencia:**
- **Certeza:**

#### P10 · ¿Qué pruebas corren en cada momento y por qué ahí? `🤖`

_Optimiza:_ que nada lento bloquee lo rápido.
_Cómo:_ leer la configuración del CI, los scripts de `package.json` y los hooks de git (husky, lint-staged).

- **Respuesta:** _pendiente_
- **Evidencia:**
- **Certeza:**

#### P11 · ¿Cuáles son las 10 pruebas más lentas y valen lo que cuestan? `🤝`

_Optimiza:_ atacar primero donde más tiempo se pierde.
_Cómo:_ la IA mide con los reportes JSON (Anexo B). Una persona decide cuáles se conservan, se bajan de capa o se borran.

- **Respuesta:** _pendiente_
- **Evidencia:**
- **Certeza:**

### Confiabilidad del resultado

#### P12 · ¿Qué porcentaje de las fallas en CI son bugs reales? `🤝`

_Optimiza:_ que el equipo vuelva a confiar en el rojo.
_Cómo:_ la IA revisa el historial del CI, si tiene acceso: reintentos y pruebas que pasan y fallan sin cambios de código. Una persona lo confirma.

- **Respuesta:** _pendiente_
- **Evidencia:**
- **Certeza:**

#### P13 · Si una prueba falla, ¿se sabe qué se rompió en menos de un minuto? `🤖`

_Optimiza:_ el tiempo de diagnóstico.
_Cómo:_ revisar los nombres de las pruebas, cuántos comportamientos verifica cada una y si e2e guarda traza, captura o video al fallar.

- **Respuesta:** _pendiente_
- **Evidencia:**
- **Certeza:**

#### P14 · ¿Las pruebas dan siempre el mismo resultado? `🤖`

_Optimiza:_ eliminar falsas alarmas.
_Cómo:_ buscar fechas reales, valores aleatorios, temporizadores sin reloj falso, dependencias de zona horaria y esperas fijas. Correr la suite en orden aleatorio y repetida (Anexo B).

- **Respuesta:** _pendiente_
- **Evidencia:**
- **Certeza:**

### Datos y mantenimiento

#### P15 · ¿Cada prueba crea y limpia sus propios datos? `🤖`

_Optimiza:_ poder correr en paralelo sin fallas al azar.
_Cómo:_ buscar estado compartido entre pruebas: variables de módulo, stores que no se reinician, base de datos compartida en e2e.

- **Respuesta:** _pendiente_
- **Evidencia:**
- **Certeza:**

#### P16 · ¿Hay pruebas que repiten lo que ya cubre otra capa? ¿Quién mantiene cada área? `🤝`

_Optimiza:_ el costo de mantenimiento. Borrar también es optimizar.
_Cómo:_ la IA detecta duplicados entre capas. Una persona asigna un dueño a cada área.

- **Respuesta:** _pendiente_
- **Evidencia:**
- **Certeza:**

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

---

## Anexo A · Prompt para el primer diagnóstico

`/frontend-standards:test-strategy` sigue estos pasos. Sin el plugin, el prompt es:

```text
Lee docs/TESTING.md completo.

1. Responde solo las preguntas marcadas 🤖 y tu parte de las 🤝 de la sección 3,
   con el formato Respuesta / Evidencia / Certeza. No modifiques código ni pruebas.
2. No respondas las preguntas 👤. Para cada una, escribe 2 o 3 preguntas concretas
   que yo pueda contestar rápido, basadas en lo que viste en el repo.
3. No toques la sección 4.
4. Al final, lista los 3 hallazgos con más riesgo y qué tan seguro estás de cada uno.

Escribe tus respuestas en el archivo y muéstrame un resumen.
```

## Anexo B · Comandos útiles

```bash
# P2 · Archivos con más cambios en los últimos 6 meses
git log --since="6 months ago" --name-only --pretty=format: -- src \
  | sort | uniq -c | sort -rn | head -20

# P7 · Mocks de módulos (revisar cuáles son propios)
grep -rnE "vi\.mock|jest\.mock" --include="*.test.*" --include="*.spec.*" \
  --exclude-dir=node_modules .

# P11 · Duraciones por prueba
npx vitest run --reporter=json --outputFile=vitest-report.json
npx playwright test --reporter=json > playwright-report.json

# P14 · Fuentes de no determinismo en pruebas
grep -rnE "Date\.now|new Date\(\)|Math\.random|waitForTimeout" \
  --include="*.test.*" --include="*.spec.*" --exclude-dir=node_modules .

# P14 · Detectar pruebas que dependen del orden o fallan al azar
npx vitest run --sequence.shuffle
npx playwright test --repeat-each=5
```

```js
// Pre-commit · .lintstagedrc.js
export default {
  '*.{js,jsx,ts,tsx,vue}': 'vitest related --run',
};
```
