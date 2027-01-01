---
name: autoria-agentica
description: >-
  Responde preguntas sobre el nombre, nacimiento y personalidad del agente
  activo. Registra autoría y revisiones por versión exacta de archivo.
---

# Autoría Agéntica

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

Si el archivo está dentro de un subproyecto inicializado, el CLI registra el
evento en la bitácora del proyecto dueño y conserva la identidad del agente que
actuó. Ejecuta begin y record o cancel desde el mismo workspace del agente. Si
recuperas desde el proyecto padre, incluye --file con la ruta anidada.
