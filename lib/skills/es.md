---
name: autoria-agentica
description: >-
  Registra qué agente crea, edita o revisa archivos del proyecto y conserva
  sus versiones exactas mediante SHA-256, sin Git ni servicios remotos.
---

# Autoría Agéntica

Ejecuta agentic-author-cli desde la raíz del proyecto. Si el binario del
usuario no está disponible, usa la copia local con node .autoria/runtime/cli.mjs.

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
