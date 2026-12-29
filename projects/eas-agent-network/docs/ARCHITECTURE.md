# EAS Agent Network 1.0 — Arquitectura

Estado: diseño aprobado para documentación; implementación aún no iniciada.

## Objetivo

Construir una red multiagente capaz de coordinar ChatGPT, OpenCode, Claude y futuros agentes para que puedan intercambiar tareas, mensajes, avances, resultados y revisiones sin depender de que Erickson copie y pegue manualmente el contexto. La red debe poder continuar trabajos autorizados mientras el propietario no está conectado, siempre que el host, los workers y los servicios de modelos estén disponibles.

## Principios

- Bridge como centro operativo y fuente de verdad de tareas, agentes, mensajes, eventos y aprobaciones.
- EAP como contrato independiente del proveedor y del transporte.
- Un adaptador por agente/proveedor; no acoplar la lógica del Bridge a una CLI específica.
- Repositorio Git como registro durable, no como transporte de tiempo real.
- Workspaces aislados por tarea y un responsable principal por tarea.
- Revisión cruzada: el agente implementador no debe ser el único revisor.
- Autonomía limitada por políticas aplicadas técnicamente.
- Portabilidad: Debian local primero; servidor Linux dedicado después.

## Componentes

1. **EAS Agent Bridge:** API, registro, autenticación, cola, leases, mensajería, eventos, aprobaciones y auditoría.
2. **EAP:** envelope JSON y contratos de mensajes.
3. **Workers:** procesos persistentes que conectan agentes al Bridge.
4. **Execution Adapters:** interfaces para ejecutar cada proveedor/modelo.
5. **MCP Server:** interfaz para que clientes MCP compatibles (ChatGPT y Claude Desktop) consulten y controlen el Bridge con permisos diferenciados.
6. **Persistencia:** SQLite al inicio, artefactos fuera del repositorio y referencias a GitHub.
7. **GitHub:** código, ramas, PRs, decisiones y evidencias duraderas.

## Topología lógica

```text
       ChatGPT (coordinator)                 Claude Desktop (MCP client)
                 |                                      |
           ChatGPT MCP client                    EAS MCP adapter
                 |                                      |
                 +------------ EAS Agent Bridge --------+
                                      |
                       +--------------+--------------+
                       |              |              |
                 OpenCode Worker  Claude Worker   Future Workers
                       |              |
                 OpenCode CLI   Claude Code CLI
                       \              /
                        isolated workspaces
                                |
                         Git / GitHub
```

## Roles operativos

- ChatGPT: coordinación, planificación, asignación, revisión y escalamiento.
- OpenCode: ejecución local de código, pruebas y documentación.
- Claude Desktop: cliente MCP interactivo para que Claude consulte y use las herramientas EAS.
- Claude Code Worker: ejecutor autónomo local candidato mediante CLI no interactiva `claude -p`.
- Qoder: futuro worker compatible con EAP.
- Erickson: propietario y autoridad final.

Claude Desktop y Claude Code están relacionados, pero no son el mismo componente operativo. La aplicación Desktop para Linux incluye Chat, Cowork y Claude Code (beta). El worker EAS debe invocar una interfaz de ejecución comprobable; no debe automatizar clics ni depender de una ventana de chat.

## Dos modos de integración de Claude

### A. Claude Desktop como cliente MCP
- EAS proporciona un servidor/adaptador MCP local.
- Claude Desktop conecta a herramientas de lectura y colaboración: listar agentes/tareas, consultar resultados, enviar mensajes y solicitar revisiones.
- Las herramientas mutantes aplican permisos y confirmaciones.
- Esta conexión habilita colaboración desde la aplicación, pero no convierte por sí sola a Desktop en un worker desatendido.

### B. Claude Code como worker
- Un proceso persistente `eas-claude-worker` consulta el Bridge, reclama tareas y ejecuta el adaptador.
- El adaptador puede invocar `claude -p` con salida JSON o stream JSON, límites de tiempo y permisos explícitos.
- Cada ejecución se realiza en un workspace aislado, con herramientas permitidas explícitamente y permisos no concedidos por defecto.
- El worker informa progreso, salida, archivos tocados, pruebas y errores al Bridge.
- La disponibilidad de CLI, login y límites de uso debe validarse en el Debian real antes de implementar el adaptador final.

## Trabajo desatendido

El sistema puede continuar sin que el propietario esté frente al equipo si se cumplen todas estas condiciones:

- El host donde corre el Bridge y los workers permanece encendido y sin suspensión.
- Los procesos se inician automáticamente y se recuperan de fallos.
- Las credenciales válidas se encuentran en el host, fuera del repositorio.
- El proveedor/modelo permite el uso automatizado y hay cuota/crédito disponible.
- La tarea está dentro de la política autorizada.
- La red y los servicios necesarios están disponibles.

La instalación de una aplicación de escritorio no garantiza ejecución en segundo plano ni acceso automatizado. Claude Code ofrece modo no interactivo, pero su uso desatendido debe respetar autenticación, términos, límites y permisos. ChatGPT en una conversación web tampoco se convierte automáticamente en un proceso persistente; el coordinador desatendido requeriría un runtime compatible y autorizado.

## Flujo de tarea

1. El coordinador crea tarea con alcance, aceptación, prioridad y límites.
2. Bridge valida identidad, permisos e idempotencia.
3. Worker compatible reclama tarea con lease.
4. Worker prepara workspace aislado.
5. Adaptador ejecuta la tarea con el agente seleccionado.
6. Worker informa progreso, bloqueos y artefactos.
7. Otro agente puede recibir una tarea de revisión relacionada.
8. Coordinador consolida resultado y determina si requiere al propietario.
9. Cambios se conservan en rama/PR; no se fusionan ni publican automáticamente.

## Despliegue por etapas

### V1 local
- Debian local.
- Bridge enlazado a 127.0.0.1.
- SQLite y almacenamiento local de artefactos.
- Un worker OpenCode; worker Claude Code después de validar CLI, login y permisos.
- Claude Desktop como cliente MCP interactivo después de validar la configuración local.
- API HTTP; polling inicial; SSE cuando sea necesario.
- MCP stdio sujeto a compatibilidad de cada cliente.

### Evolución
- Host Linux dedicado.
- Supervisor systemd y reinicio controlado.
- HTTPS detrás de reverse proxy para acceso remoto.
- PostgreSQL solo cuando el volumen/concurrencia lo justifique.
- Nuevos workers sin cambiar EAP.
