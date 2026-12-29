---
name: test-strategy
description: Llena docs/TESTING.md, la estrategia de pruebas del proyecto, y su diagnóstico, docs/TESTING-DIAGNOSIS.md. Propone el contexto con lo que dice el repo, responde con evidencia las preguntas del diagnóstico que le tocan a la IA, convierte las de la persona en preguntas concretas y señala los tres hallazgos de más riesgo, sin tocar las decisiones. Úsala después de adoptar el estándar, cuando un bug llegue a producción, cuando cambie el stack o cuando pidan optimizar las pruebas o el pipeline.
---

# Estrategia de pruebas

`docs/TESTING.md` dice cómo se prueba el proyecto: el contexto, las decisiones
que aprueba una persona y las reglas de cada prueba. De dónde salen esas
decisiones está aparte, en `docs/TESTING-DIAGNOSIS.md`: 16 preguntas con su
evidencia, en su fecha (E-48). Las plantillas son
`${CLAUDE_PLUGIN_ROOT}/templates/docs/TESTING.md` y
`${CLAUDE_PLUGIN_ROOT}/templates/docs/TESTING-DIAGNOSIS.md`; esta skill sigue el
Anexo A de la segunda.

## Pasos

1. **Lee lo que hay.** Los dos archivos enteros; el que no exista, créalo desde
   su plantilla. Si `docs/TESTING.md` aún lleva el diagnóstico dentro (P1 a P16
   en su sección 3), propón moverlo tal cual, con los anexos, y deja en la
   sección 3 el párrafo de la plantilla. Lee también lo que el proyecto ya dice de pruebas: otro documento
   (un `PLAYWRIGHT.md`, una guía en `docs/`), la configuración de Vitest y de
   Playwright, el CI, los scripts de `package.json`, los hooks de git y
   `docs/TECH-DEBT.md`. Si otro documento ya cubre una parte, propón moverla;
   no la dupliques.
2. **El contexto** (sección 2) lo llena una persona. Propón, con su evidencia,
   los campos que el repo responde: stack, lenguaje y tipos, CI, pruebas que
   existen (herramientas y capas, sin contarlas). Si el CI guarda las corridas,
   el tiempo del pipeline va en la sección 6. Los demás van a la ronda de preguntas del paso 5.
3. **El diagnóstico** (`docs/TESTING-DIAGNOSIS.md`): responde las preguntas 🤖 y tu parte de las
   🤝 con Respuesta, Evidencia y Certeza. La evidencia es una ruta, un comando
   con su salida o un ticket; sin evidencia, dilo y no lo deduzcas.
   - No cambies código ni pruebas. En P6, la mutación manual se revierte en el
     acto y `git status` queda como estaba; Stryker se instala sólo con
     confirmación.
   - Correr una suite entera, repetirla (P14) o medirla (P11) puede tardar:
     di cuánto antes y pide confirmación para el E2E repetido.
   - Nunca el modo watch, la UI ni `--headed`: bloquean la terminal.
   - Los comandos del Anexo B son un punto de partida; usa los scripts reales
     del proyecto.
4. **Las preguntas 👤** no se responden. Debajo de cada una, escribe 2 o 3
   preguntas concretas que la persona conteste rápido, con lo que viste en el
   repo (las rutas, los flujos y los nombres reales).
5. **Una sola ronda de preguntas** a la persona: los campos del contexto que
   faltan y las 👤, con opciones cuando se pueda. Escribe sus respuestas en el
   archivo, con su nombre como evidencia.
6. **Las decisiones** (sección 4) no se tocan. Si el diagnóstico pide un cambio
   (la forma de la suite, una capa, una etapa del pipeline, un umbral), propónlo
   citando la P que lo justifica, y aplícalo sólo con aprobación. Lo mismo para
   la herramienta de cada capa en 4.2: propón las que el proyecto ya usa.
7. **El cierre:** actualiza «Última revisión» y «Medido el», lista los tres
   hallazgos de más riesgo con su certeza, y resume lo que quedó respondido y
   lo que espera a la persona. Lo encontrado y no arreglado va a
   `docs/ISSUES.md`.

Cuando un bug llegue a producción, la entrada es P3: en qué capa debió
atraparse y por qué no lo hizo. De ahí puede salir un cambio en la sección 4.

## Qué no hacer

- Responder una pregunta 👤 o una decisión de la sección 4 sin la persona.
- Ajustar una prueba al código: si el código hace otra cosa que lo esperado, se
  reporta como posible bug (regla 2).
- Instalar una herramienta, cambiar el CI o el pre-commit sin confirmación.
