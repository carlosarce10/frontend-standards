# Diagnóstico de las pruebas — {{nombre del proyecto}}

> **Medido el:** {{AAAA-MM-DD}} · **Responsable:** {{nombre}}
>
> La foto de cómo estaban las pruebas ese día, con su evidencia. Sus números no se ponen al día a mano: cambian cuando se repite el diagnóstico (`/frontend-standards:test-strategy`). Lo que manda al escribir una prueba está en `docs/TESTING.md`.

---

## Preguntas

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
_Cómo:_ auditar los `vi.mock` / `jest.mock` sobre módulos propios frente a la simulación de red con MSW (Anexo B). Reportar cuáles rompen la regla 5 de `docs/TESTING.md`.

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
_Cómo:_ llenar la columna "Presupuesto" de la tabla 4.3 de `docs/TESTING.md`.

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

## Anexo A · Prompt para el primer diagnóstico

`/frontend-standards:test-strategy` sigue estos pasos. Sin el plugin, el prompt es:

```text
Lee docs/TESTING.md y docs/TESTING-DIAGNOSIS.md completos.

1. Responde solo las preguntas marcadas 🤖 y tu parte de las 🤝 del diagnóstico,
   con el formato Respuesta / Evidencia / Certeza. No modifiques código ni pruebas.
2. No respondas las preguntas 👤. Para cada una, escribe 2 o 3 preguntas concretas
   que yo pueda contestar rápido, basadas en lo que viste en el repo.
3. No toques la sección 4 de docs/TESTING.md.
4. Al final, lista los 3 hallazgos con más riesgo y qué tan seguro estás de cada uno.

Escribe tus respuestas en docs/TESTING-DIAGNOSIS.md y muéstrame un resumen.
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
