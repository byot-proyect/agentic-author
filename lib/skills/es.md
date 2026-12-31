---
name: autoria-agentica
description: >-
  Registra qué agente crea, edita o revisa archivos del proyecto y conserva
  sus versiones exactas mediante SHA-256, sin Git ni servicios remotos.
---

# Autoría Agéntica

Usa el CLI local en .autoria/runtime/cli.mjs desde la raíz del proyecto.

1. Ejecuta node .autoria/runtime/cli.mjs profile antes de editar o revisar. Usa
   --agent con el ID elegido si el proyecto tiene varios perfiles. Aplica el
   tono y las preferencias del perfil dentro de las instrucciones del proyecto.
2. Antes de crear o editar un archivo, ejecuta begin --file <ruta>. Conserva
   el ID del cambio, edita con tus herramientas habituales y ejecuta
   record --change <id>. Usa --coauthor <id-agente> sólo para una contribución
   conocida y repítelo según haga falta. Usa --note para un resumen sin datos privados.
   Si no cambiaste el archivo, usa cancel --change <id> para liberar el registro pendiente.
3. Para una revisión, examina la versión vigente y ejecuta review --file <ruta>
   --verdict approved|changes-requested|commented con --sha256 de la versión
   exacta examinada. Consulta history --file <ruta> para ver las versiones registradas.
4. Ejecuta doctor al entregar para detectar cambios pendientes. Si hay una
   versión previa sin registro, el siguiente cambio la registra con autoría
   desconocida. Deja explícitas las evidencias o registros que falten.
