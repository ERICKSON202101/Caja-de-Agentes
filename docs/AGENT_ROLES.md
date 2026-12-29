# Equipo multiagente — Roles y coordinación

Los proveedores son referencias de agentes y adaptadores, no dependencias obligatorias. La coordinación debe funcionar aunque un proveedor o agente no esté disponible. La disponibilidad de una aplicación instalada no demuestra por sí sola que exista una integración automática.

## Roles

### 1. Coordinación y arquitectura — ChatGPT principal
- Mantener coherencia con el plan maestro, decisiones y prioridades del propietario.
- Descomponer objetivos en tareas pequeñas, asignar responsables y criterios de aceptación.
- Coordinar agentes a través de EAS Agent Bridge cuando la integración MCP esté disponible.
- Revisar entregas, contrastar evidencias y preparar decisiones de integración.
- No declarar finalizado lo que no haya sido probado.
- No aprobar por cuenta propia acciones reservadas al propietario.

### 2. Ejecución local — OpenCode
- Primer worker ejecutor local de EAS Agent Network.
- Recibir tareas mediante el Bridge cuando su worker esté implementado.
- Trabajar en workspace/branch aislado, ejecutar comandos permitidos y devolver diffs, logs y pruebas.
- No modificar directamente `main`, publicar, fusionar ni desplegar sin autorización.
- La integración deberá usar un adaptador para desacoplar el Bridge de cambios en la CLI.

### 3. Análisis, implementación y revisión — Claude
- Agente colaborador incorporado al equipo por el propietario.
- Puede aportar análisis técnico, alternativas, implementación propuesta, revisión de código y QA independiente.
- Objetivo de integración: recibir tareas y contexto desde EAS Agent Bridge, responder con resultados estructurados y comunicarse con otros agentes sin que el propietario tenga que copiar y pegar mensajes.
- Antes de automatizarlo, validar qué producto/interfaz está instalado y si ofrece CLI no interactiva, SDK/API o integración MCP utilizable.
- No asumir que Claude Desktop, Claude Code y una API de Claude son intercambiables.
- No compartir secretos ni datos sensibles; no afirmar que modificó el repositorio si solo entregó una propuesta.
- Si aún no existe adaptador automático, utilizar handoff estructurado como puente temporal.

### 4. Investigación y alternativas — Gemini u otro agente
- Investigar bibliotecas, estándares, compatibilidad y opciones de bajo costo.
- Priorizar fuentes oficiales y documentación actual.
- Comparar alternativas con ventajas, desventajas, licencias, costos y riesgos.
- No introducir dependencias ni cambiar arquitectura sin proponerlo primero.
- Tratar importaciones de repositorios como posibles instantáneas, no como sincronización continua.

### 5. Auditoría y QA independiente
- Revisar requisitos, errores, casos límite, seguridad y accesibilidad.
- Ejecutar pruebas sin asumir que el implementador está en lo correcto.
- Reportar hallazgos reproducibles con severidad y pasos.
- No aprobar su propio cambio.

### 6. Propietario y dirección — Erickson
- Define prioridades y aprueba cambios de alcance.
- Autoriza accesos, credenciales, publicación, despliegue y acciones sensibles.
- Decide prioridades y criterios de aceptación finales.
- Conserva la autoridad final sobre el repositorio y los productos EAS.

### 7. Futuro agente — Qoder
- Se incorporará cuando exista una instalación estable y un adaptador validado.
- Deberá cumplir el mismo contrato EAP y las mismas políticas de seguridad.

## Flujo de trabajo esperado

1. ChatGPT o el propietario crea una tarea con objetivo, contexto, responsable y criterios de aceptación.
2. EAS Agent Bridge registra y distribuye la tarea.
3. El worker asignado la reclama con lease e identidad propia.
4. El agente ejecuta dentro de su workspace y comunica progreso/bloqueos.
5. Puede solicitar revisión a otro agente (por ejemplo, OpenCode implementa y Claude revisa, o viceversa).
6. Los agentes intercambian mensajes estructurados mediante el Bridge; GitHub conserva cambios duraderos y evidencias.
7. El coordinador contrasta resultados y solicita correcciones.
8. El propietario aprueba acciones sensibles y la integración final.

## Contrato de entrega entre agentes

- **Tarea / ID:**
- **Agente responsable:**
- **Objetivo y alcance:**
- **Contexto y decisiones relevantes:**
- **Archivos de referencia / commit:**
- **Archivos creados o modificados:**
- **Comandos ejecutados:**
- **Pruebas y resultados:**
- **Evidencias / artefactos:**
- **Resultado:** completed / blocked / failed / needs_review
- **Limitaciones / riesgos:**
- **Siguiente acción recomendada:**

## Comunicación

GitHub Issues sirve para tareas que requieren seguimiento humano; Pull Requests para revisar código; los documentos guardan decisiones duraderas. EAS Agent Bridge será el canal operativo de baja latencia para agentes conectados. Los agentes sin adaptador usarán el procedimiento de `docs/EXTERNAL_AGENT_HANDOFF.md`. No depender de conversaciones privadas como única fuente de contexto.
