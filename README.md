# SDD y AI-DLC

La IA ha presentado problemas a la hora de desarrollar software, pues sus resultados son subóptimos. Tanto el desarrollo asistido por IA como el **Automo** que es generar aplicaciones completas con IA. Usadas en diseño, codificación y testing.

En el ciclo de vida del desarrollo de software (**SDLC**) se debe incorporar la IA no como un asistente, sino como un **colaborador más** dentro del proceso.

## AI-DLC

- La IA genera planes y busca orientación, el humano revisa y toma decisiones finales, al tener la base contextual y conocimiento pleno de los requerimientos.
- La IA realiza las tareas rutinarias, mientras el equipo fomenta el pensamiento y toma de decisiones, buscando la innovación y entrega de resultados.

### Flujo de trabajo

1. Crea plan
2. Realiza preguntas para tener contexto
3. Se le da clarificación
4. Implementa el plan una vez aprobado

### Fases

| Fase | Descripción |
|---|---|
| **Inicial** | Construir los requerimientos y ser validados por el equipo. |
| **Construcción** | Utilizar contexto para proponer arquitectura, modelos de dominio, solución de código y pruebas. El equipo brinda aclaraciones de decisiones técnicas. |
| **Operaciones** | Aplica el contexto de fases anteriores para gestionar infraestructura como código e implementarlas, bajo supervisión del equipo. |

## Cambios de Scrum

| Scrum | AI-DLC |
|---|---|
| Sprint | **Bloques:** pasar de semanas a días u horas |
| Épicas | **Unidades de trabajo** |

## Beneficios

- **Velocidad:** desarrollo al generar ciertas partes del mismo.
- **Innovación:** se libera tiempo de desarrollo para aplicarlo en innovación.
- **Calidad:** el continuo feedback del equipo permite llevar un proceso de calidad.
- **Capacidad de respuesta al mercado:** la velocidad permite una mejor respuesta a los cambios de mercado.
- **Experiencia del desarrollador:** reduce la carga cognitiva, aunque esto también se debería revisar con pinzas.

## TDD, BDD y SDD

| Enfoque | Descripción |
|---|---|
| **TDD** – *Test Driven Development* | Hablar en código, emplear el código que directamente interpreta la máquina. |
| **BDD** – *Behavior Driven Development* | Describir en lenguaje natural lo que se quiere, pero siguiendo un formato **GIVEN / WHEN / THEN**. |
| **SDD** – *Spec Driven Development* | Lenguaje natural, se escribe en propias palabras lo que se quiere y cómo hacerlo, pero no se revisa sintaxis, sino el resultado. |

### ¿Cuándo usar cada una?

- **TDD:** cuando la lógica es crítica o compleja (cálculos, validaciones, reglas de negocio) y se necesita una red de seguridad para refactorizar sin romper nada.
- **BDD:** cuando negocio y desarrollo deben ponerse de acuerdo en el comportamiento esperado, y los criterios de aceptación tienen que ser claros y verificables por todos.
- **SDD:** cuando se desarrolla con agentes de IA y se quiere control, trazabilidad y menos ambigüedad que en el vibe coding.
- **AI-DLC:** cuando no basta con una práctica y se quiere rediseñar el ciclo de vida completo (inicio, construcción y operación) con la IA como colaboradora.

> No son excluyentes: TDD y BDD siguen siendo la red de seguridad (los tests), SDD define la intención que la IA implementa, y AI-DLC integra todo dentro de un proceso completo.

![Mapa generado por skill](mapa_resultado.svg)
