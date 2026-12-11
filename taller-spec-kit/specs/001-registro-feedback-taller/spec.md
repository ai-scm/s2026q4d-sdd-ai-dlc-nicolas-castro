# Feature Specification: Registro y Feedback de Taller

**Feature Branch**: `001-registro-feedback-taller`

**Created**: 2026-12-11

**Status**: Draft

**Input**: User description: "App de registro y feedback para un taller. Historia 1: se registra con su nombre (email y rol opcionales). Historia 2: califica el taller 1-5 y deja un comentario opcional. No construyan login, edición/borrado, ni relación entre feedback y asistente."

## Clarifications

### Session 2026-12-11

- Q: ¿La app debe mostrar los resultados recolectados o solo recolectar? → A: Solo recolectar; sin vista de resultados (los datos se leen desde los archivos).
- Q: ¿Los archivos de datos (CSV) deben versionarse en git? → A: No; la carpeta de CSV se incluye en `.gitignore` y los archivos se crean automáticamente con su encabezado.
- Q: ¿Los formularios van en la misma página o en páginas separadas? → A: Dos páginas separadas con su propio enlace (registro y feedback) más una página de inicio que enlaza a ambas.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Registrarse en el taller (Priority: P1)

Una persona que asiste al taller abre la página de registro (desde su enlace directo o desde la
página de inicio), escribe su nombre y, si quiere, su email y
su rol (p. ej. "estudiante", "docente"), y envía el formulario. La aplicación confirma que quedó
registrada.

**Why this priority**: sin registro no hay constancia de quién asistió; es el valor mínimo de la
aplicación y funciona aunque el feedback no exista todavía.

**Independent Test**: se puede probar completo enviando el formulario de registro y verificando
que aparece la confirmación y que el registro queda guardado con los datos ingresados.

**Acceptance Scenarios**:

1. **Given** el formulario de registro vacío, **When** la persona escribe solo su nombre y envía,
   **Then** ve un mensaje de confirmación y el registro queda guardado con email y rol vacíos.
2. **Given** el formulario de registro, **When** la persona escribe nombre, email y rol válidos y
   envía, **Then** ve la confirmación y el registro queda guardado con los tres datos.
3. **Given** el formulario de registro, **When** la persona envía sin nombre (vacío o solo
   espacios), **Then** ve un mensaje que indica que el nombre es obligatorio y no se guarda nada.
4. **Given** el formulario de registro, **When** la persona escribe un email con formato inválido,
   **Then** ve un mensaje indicando que el email no es válido y no se guarda nada.

---

### User Story 2 - Calificar el taller (Priority: P2)

Una persona abre la página de feedback (desde su enlace directo o desde la página de inicio),
elige una calificación de 1 a 5 y, si quiere, escribe
un comentario. Al enviar, la aplicación confirma que el feedback fue recibido. El feedback es
anónimo: no se vincula con ningún registro de asistente.

**Why this priority**: el feedback mide la calidad del taller, pero depende de que haya habido
asistentes; aporta valor una vez existe el registro.

**Independent Test**: se puede probar completo enviando el formulario de feedback con una
calificación y verificando la confirmación y que el feedback queda guardado, sin necesidad de
haberse registrado antes.

**Acceptance Scenarios**:

1. **Given** el formulario de feedback, **When** la persona elige calificación 4 sin comentario y
   envía, **Then** ve la confirmación y el feedback queda guardado con calificación 4 y
   comentario vacío.
2. **Given** el formulario de feedback, **When** la persona elige calificación 5 y escribe un
   comentario, **Then** el feedback queda guardado con ambos datos.
3. **Given** el formulario de feedback, **When** la persona envía sin elegir calificación, **Then**
   ve un mensaje indicando que la calificación es obligatoria y no se guarda nada.
4. **Given** una petición con calificación fuera de rango (0, 6, decimal o texto), **When** se
   envía, **Then** se rechaza con un mensaje de error y no se guarda nada.

---

### Edge Cases

- Nombre, rol o comentario con comas, comillas o saltos de línea: se guardan íntegros, sin
  corromper ni desplazar otros registros.
- Espacios al inicio o final de los campos: se recortan antes de guardar.
- Textos excesivamente largos: se rechazan con mensaje claro si superan los límites
  (nombre y rol 100 caracteres, email 254, comentario 1000).
- La misma persona se registra dos veces o envía feedback varias veces: se acepta cada envío
  como una entrada nueva; no hay detección de duplicados.
- Dos envíos simultáneos: ambos se guardan completos, sin pérdida ni mezcla de datos.
- El almacenamiento todavía no existe (primer uso): se crea con su encabezado y se guarda el
  primer registro.
- Un error al guardar: la persona ve un mensaje de error y los datos previamente guardados
  permanecen intactos.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El sistema MUST ofrecer un formulario de registro con nombre (obligatorio), email
  (opcional) y rol (opcional, texto libre).
- **FR-002**: El sistema MUST rechazar el registro si el nombre está vacío tras recortar espacios.
- **FR-003**: El sistema MUST validar el formato del email solo cuando se ingresa uno.
- **FR-004**: El sistema MUST guardar cada registro válido como una nueva entrada, con la fecha y
  hora en que se recibió.
- **FR-005**: El sistema MUST ofrecer un formulario de feedback con calificación entera de 1 a 5
  (obligatoria) y comentario (opcional).
- **FR-006**: El sistema MUST rechazar cualquier calificación que no sea un entero entre 1 y 5.
- **FR-007**: El sistema MUST guardar cada feedback válido como una nueva entrada, con la fecha y
  hora en que se recibió, sin ningún dato que lo vincule a un asistente.
- **FR-008**: El sistema MUST validar los datos también al recibirlos, no solo en el formulario.
- **FR-009**: El sistema MUST mostrar un mensaje de confirmación tras cada envío exitoso y un
  mensaje de error específico por campo cuando un envío es rechazado, conservando lo escrito.
- **FR-010**: Las entradas guardadas MUST NOT modificarse ni eliminarse nunca; cada envío solo
  agrega información nueva.
- **FR-011**: El sistema MUST NOT incluir inicio de sesión, cuentas de usuario, edición ni borrado
  de registros o feedback.
- **FR-012**: Ambos formularios MUST ser accesibles sin identificarse.
- **FR-013**: El sistema MUST NOT ofrecer ninguna vista, listado, resumen ni exportación de
  registros o feedback; solo recolecta datos.
- **FR-014**: La carpeta donde se guardan los datos MUST estar excluida del control de versiones,
  de modo que nombres, emails y comentarios nunca se publiquen en el repositorio.
- **FR-015**: El registro y el feedback MUST estar en páginas separadas, cada una con su propio
  enlace directo, y MUST existir una página de inicio con enlaces a ambas.

### Key Entities

- **Registro de asistente**: una inscripción al taller. Atributos: nombre, email (opcional), rol
  (opcional), fecha/hora de registro.
- **Feedback**: una evaluación anónima del taller. Atributos: calificación (1–5), comentario
  (opcional), fecha/hora de envío. No tiene relación con Registro de asistente.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Una persona completa su registro en menos de 30 segundos.
- **SC-002**: Una persona envía su feedback en menos de 30 segundos.
- **SC-003**: El 100% de los envíos válidos queda guardado y el 100% de los inválidos se rechaza
  sin guardar nada.
- **SC-004**: Tras cualquier cantidad de envíos, el 100% de las entradas anteriores permanece
  idéntico (ninguna se pierde ni se altera).
- **SC-005**: Al menos el 90% de los asistentes completa el registro en el primer intento sin
  ayuda.
- **SC-006**: 50 personas pueden enviar registro o feedback en el mismo minuto sin pérdida de
  datos.

## Assumptions

- La aplicación atiende a un único taller; no hay gestión de múltiples talleres ni sesiones.
- El rol es texto libre opcional, no una lista cerrada.
- No se impide el registro duplicado ni el feedback múltiple, ya que no hay identidad de usuario
  ni relación entre feedback y asistente.
- Los datos se revisan directamente en los archivos locales de la carpeta de datos (ver FR-013
  y FR-014); no se comparten a través del repositorio.
- La interfaz está en español y se usa desde un navegador de escritorio o móvil.
- Se aplican las reglas de la constitución del proyecto (persistencia solo-append, sin
  autenticación).
