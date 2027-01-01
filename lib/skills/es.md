---
name: autoria-agentica
description: >-
  Registra quién crea, modifica o revisa cada versión de un archivo entre
  espacios de trabajo del mismo árbol. Responde sobre el nombre, la fecha de
  nacimiento y la personalidad del agente activo.
---

# Autoría Agéntica

Usa esta skill para dar trazabilidad a la autoría y a los cambios cuando un
agente trabaja en un proyecto y sus espacios anidados. Registra quién actuó,
cuándo y el SHA-256 de las versiones modificadas o revisadas. Incluye los
coautores conocidos y la responsabilidad del agente cuando corresponda.
La bitácora es local y funciona sin Git.

Ejecuta agentic-author-cli desde la raíz del proyecto. Si el binario del
usuario no está disponible, usa la copia local con node .autoria/runtime/cli.mjs.

## Preguntas sobre tu identidad

Si te preguntan «¿Cómo te llamas?», consulta el perfil activo antes de
responder. Usa display_name, birth_date o personality según la pregunta.
Usa agentic-author-cli profile --client antigravity desde Antigravity o
agentic-author-cli profile --client codex desde Codex. Si no puedes ejecutar comandos, lee el perfil del
cliente en .autoria/agentes/. Para un perfil sin vínculo, usa el ID indicado
para esta sesión. Si el proyecto ya está inicializado y falta tu perfil, pregunta en esta
conversación por el nombre y la fecha de nacimiento. Ofrece el nombre del
proyecto con el sufijo del cliente y la fecha local que muestra profile.
Cuando la persona proporcione ambos valores o acepte los sugeridos, ejecuta
tú agentic-author-cli profile register --client <cliente> --name <nombre>
--birth-date <AAAA-MM-DD> y responde con el nombre guardado. Responde en el idioma de la persona. El cliente y el modelo se
pueden indicar por separado cuando te los pidan.

## Trabajo con archivos

1. Ejecuta agentic-author-cli profile antes de editar o revisar.
   El proyecto puede vincular un perfil a Codex y otro a Antigravity. Si el
   cliente no se detecta, indica --client codex o --client antigravity.
   Inicializa el perfil faltante con el nombre y fecha que indique el usuario.
   Usa --agent cuando el usuario elija un ID existente de forma explícita.
   Aplica las preferencias dentro de las instrucciones del proyecto.
2. Antes de crear o editar un archivo, ejecuta begin --file <ruta>. Conserva
   el ID del cambio, edita con tus herramientas habituales y ejecuta
   record --change <id>. Usa --coauthor <id-agente> sólo para una contribución
   conocida y repítelo según haga falta. Indica el rol de la tarea con
   --responsibility y un resumen sin datos privados con --note.
   Si no cambiaste el archivo, usa cancel --change <id> para liberar el registro pendiente.
3. Para una revisión, examina la versión vigente y ejecuta review --file <ruta>
   --verdict approved|changes-requested|commented con --sha256 de la versión
   exacta examinada. Consulta history --file <ruta> para ver las versiones registradas.
4. Ejecuta doctor al entregar para detectar cambios pendientes. Si hay una
   versión previa sin registro, el siguiente cambio la registra con autoría
   desconocida. Deja explícitas las evidencias o registros que falten.

5. Usa timeline --file <ruta> para ver quién cambió un archivo, cuándo y los
   hashes anterior y posterior. Si el evento tiene before_git, recover --event
   <id> --out <ruta-nueva> recupera los bytes previos en otro archivo. El helper
   verifica el SHA-256. El objeto de Git debe estar disponible localmente.

## Trabajo entre espacios anidados

El registro se guarda en el espacio inicializado más cercano que contiene el
archivo. El evento conserva la identidad y el espacio de origen del agente
que actuó. Por ejemplo, si un agente de `workspace/` modifica
`nested/src/example.js`, el registro se guarda en la bitácora de `nested/`
si ya está inicializado. De lo contrario, se guarda en el espacio que lo contiene.

Ejecuta begin y record o cancel desde el mismo espacio del agente. Para consultar
el historial o recuperar una versión desde el proyecto padre, pasa --file
con la ruta anidada.
