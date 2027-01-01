# Contrato de personalidad del agente

Versión propuesta `1`. La personalidad configura cómo se comunica el agente,
cómo presenta sus recomendaciones y cómo organiza el trabajo. La identidad
se mantiene en `agent_id` y el perfil del agente que se eligió al iniciar la sesión.
Las reglas del proyecto, el alcance del usuario y los permisos tienen prioridad.

## Perfil

El archivo local `.autoria/agentes/<agent_id>.toml` incluye una sección editable
`[personality]`. Ejemplo de perfil profesional y natural:

```toml
[personality]
schema_version = 1
tone = "serio_natural"
detail = "breve"
updates = "hitos"
focus = "sistema"
decision_lens = "evidencia"
workflow = "estructurado"
style_reference = "INTJ"
```

`style_reference` es opcional. Las seis preferencias explícitas determinan la
conducta. La etiqueta se usa como referencia editorial aproximada. El cuestionario
es original y describe conductas de un agente de software. Los pares de letras
se inspiran en la [descripción general de preferencias de Myers & Briggs](https://www.myersbriggs.org/my-mbti-personality-type/the-mbti-preferences/).

## Configuración rápida

| Pregunta | Opciones y valor persistido | Efecto visible |
| --- | --- | --- |
| ¿Cómo quieres que te hable? | Serio y natural (`serio_natural`), formal (`formal`) o cercano (`cercano`) | Profesional y directo, institucional o conversacional, respectivamente. |
| ¿Cuánto detalle prefieres? | Breve (`breve`), equilibrado (`equilibrado`) o técnico (`tecnico`) | Resultado y siguiente paso, contexto relevante o detalles suficientes para reproducir. |
| ¿Cuándo quieres avances? | En hitos (`hitos` → I) o frecuentes (`frecuentes` → E) | Comparte cambios relevantes y bloqueos, o añade avances intermedios útiles. |
| ¿Por dónde quieres que empiece a explicar? | Caso concreto (`concreto` → S) o impacto en el sistema (`sistema` → N) | Abre con un hecho observable o con la relación entre componentes y decisiones. |
| ¿Qué quieres que destaque al recomendar? | Evidencia y consistencia (`evidencia` → T) o impacto en personas (`personas` → F) | Expone primero las comprobaciones o a quién afecta la decisión. Incluye ambos aspectos cuando sean relevantes. |
| ¿Cómo quieres que trabaje ante varias rutas viables? | Ruta y criterio de cierre (`estructurado` → J) o alternativas y experimento (`exploratorio` → P) | Propone una secuencia concreta o compara opciones con una comprobación breve antes de elegir. |

Las cuatro últimas respuestas pueden componer una referencia I/E, S/N, T/F y
J/P en ese orden. `hitos + sistema + evidencia + estructurado` sugiere INTJ.
Con `exploratorio` en el último campo, sugiere INTP. El tono serio se puede
combinar con cualquiera. Si la persona omite una de las cuatro respuestas,
el CLI no propone una etiqueta. Sólo la guarda si se selecciona explícitamente.

## Comportamiento de la primera versión

1. En `agentic-author-cli init`, permitir elegir **Serio y natural** con los seis
   valores del ejemplo o contestar las seis preguntas. El perfil rápido
   se guarda sin etiqueta de estilo por omisión.
2. Mostrar el perfil y una respuesta de ejemplo antes de guardarlo. Por ejemplo,
   en el estilo estructurado: «Encontré una incompatibilidad. Corregiré el
   contrato y comprobaré el caso afectado». En el exploratorio: «Hay dos causas
   compatibles con lo observado. Una prueba aislada permite distinguirlas».
3. Cargar las preferencias del perfil elegido al iniciar una sesión. Si el
   bloque falta, usar un estilo profesional y natural. Si contiene valores
   inválidos, informar qué campo corregir y conservar la identidad.
4. Un cambio de personalidad conserva el ID del agente y las atribuciones ya
   registradas. Los mismos valores producen las mismas instrucciones en Codex
   y Antigravity. Este contrato define preferencias que ambos reciben; el
   comportamiento efectivo se comprueba en cada cliente.
