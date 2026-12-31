# Agentic Author · Autoría Agéntica

Proyecto independiente para identidad de agentes y trazabilidad local de archivos.

## Alcance inicial

- `agentic-author init` instalará la skill `autoria-agentica` en el workspace, creará o reutilizará un perfil y conectará un bloque administrado de instrucciones en `AGENTS.md`.
- Codex y Antigravity serán los primeros clientes. Compartirán la instalación de la skill en `.agents/skills/`.
- Cada proyecto conservará en `.autoria/` la identidad de sus agentes y el registro de autoría, coautoría y revisión por versión de archivo. La huella se calculará con SHA-256 sobre los bytes del archivo.
- El CLI y la bitácora funcionarán localmente con independencia de Git, servicios externos y `byot.toml`. Git versionará el código fuente del proyecto.

Estado inicial del repositorio. La implementación y la distribución del CLI quedan pendientes.
