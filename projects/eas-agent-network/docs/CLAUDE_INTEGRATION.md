# Integración de Claude con EAS Agent Network

Estado: diseño de integración. No se han instalado dependencias ni configurado la aplicación del usuario desde este documento.

## Entorno confirmado

El propietario indica que instaló Claude Desktop en Debian. La documentación oficial actual de Anthropic indica que la aplicación Linux está en beta y que incluye Chat, Cowork y Claude Code. Requisitos publicados: Debian 12 o posterior, arquitectura x86_64 o arm64. Cowork requiere virtualización KVM/QEMU; esto puede no estar disponible en Linux dentro de Crostini/ChromeOS. La falta de KVM para Cowork no implica que Chat o Claude Code no funcionen.

## Objetivos

1. Permitir que Claude Desktop converse con EAS Agent Bridge a través de MCP.
2. Permitir que Claude Code ejecute tareas asignadas por el Bridge en modo no interactivo.
3. Mantener una identidad separada para el cliente Desktop y para el worker, con permisos mínimos.
4. Habilitar colaboración Claude ↔ OpenCode ↔ coordinador a través de mensajes EAP.
5. Permitir trabajo desatendido solo cuando el host y worker estén activos, autenticados y autorizados.

## Modo 1 — Claude Desktop como cliente MCP

El Bridge expondrá un servidor MCP local. Claude Desktop lo configurará como servidor local y podrá utilizar herramientas como:
- `eas_list_agents`
- `eas_list_tasks`
- `eas_get_task`
- `eas_get_messages`
- `eas_send_message`
- `eas_request_review` (solicitud, no ejecución privilegiada)
- `eas_create_task` (con límites y confirmación)
- `eas_get_audit` (solo lectura autorizada)

Las herramientas de lectura se separan de las mutantes. Las acciones sensibles no se exponen como una aprobación implícita del modelo; deben pasar por el motor de políticas y el control del propietario.

La configuración MCP de Claude Desktop se hará mediante la interfaz de configuración de la versión instalada o el archivo de configuración que la documentación de esa versión indique. No se debe sobrescribir un archivo de configuración existente: primero respaldarlo y combinar la entrada `mcpServers`.

## Modo 2 — Claude Code Worker

Diseño del proceso:
1. `eas-claude-worker` inicia y se registra en Bridge.
2. Envía heartbeat y consulta tareas compatibles.
3. Reclama una tarea con lease.
4. Crea o usa un worktree aislado.
5. Invoca Claude Code en modo no interactivo (`claude -p`) a través de un adaptador.
6. Usa salida estructurada (`--output-format json` o `stream-json`) para normalizar el resultado.
7. Reporta progreso, resultado, archivos tocados, comandos, pruebas y riesgos.
8. Entrega el workspace para revisión cruzada o limpieza según política.

La CLI oficial documenta `-p/--print` para ejecución sin modo interactivo, `--output-format` para salida estructurada y `--permission-prompts none` para denegar permisos que no puedan resolverse en ejecuciones no interactivas. El adaptador debe usar allowlists de herramientas y permisos mínimos. No usar `--dangerously-skip-permissions`, `bypassPermissions` ni equivalentes para conseguir autonomía.

## Límites y seguridad

- No automatizar la interfaz gráfica con clics o captura de pantalla.
- No asumir que Desktop abierto es requisito para el worker.
- No asumir que la suscripción del usuario autoriza cualquier forma o volumen de automatización; verificar el método de autenticación y límites aplicables.
- No guardar claves ni tokens en Git, prompts, logs o artefactos.
- No compartir credenciales de OpenCode/Claude.
- El proceso debe tener timeout, límites de recursos, workspace aislado y política de red.
- El worker no puede ejecutar push, merge, deploy, publicación ni borrado sensible sin aprobación.
- Si Claude Code no está instalado como comando accesible, detener la integración y documentar el bloqueo; no instalarlo sin autorización adicional.

## Validación local antes de codificar

Ejecutar manualmente en Debian, sin instalar ni modificar nada:

```bash
command -v claude
claude --version
claude -p --output-format json "Responde únicamente: EAS_CLAUDE_WORKER_OK"
```

La tercera orden puede consumir uso de la cuenta y requiere autenticación. Ejecutarla solo cuando el propietario lo decida. Si no desea consumir uso aún, realizar únicamente las dos primeras comprobaciones.

Para comprobar Desktop y su versión, abrir Claude Desktop y revisar About/Acerca de. Confirmar que aparece la pestaña Code. La configuración MCP se hará después de tener un Bridge funcional y probado.

## Pruebas de aceptación

- CLI identificada y versión registrada.
- Una ejecución `claude -p` de prueba devuelve JSON válido y código de salida correcto.
- Worker se registra con identidad propia y heartbeat.
- Worker recibe una tarea mock y devuelve un resultado sin tocar el repositorio.
- Claude Desktop lista herramientas EAS MCP y puede consultar estado.
- Claude puede enviar un mensaje EAP que OpenCode reciba; OpenCode puede responder y Claude puede consultar la respuesta.
- Prueba negativa: una tarea que intenta ejecutar una acción denegada no puede hacerlo.
- Prueba de desconexión: worker detenido o lease vencido no permite que una ejecución huérfana continúe con efectos.

## Fuentes oficiales

- Claude Desktop en Linux (beta): https://code.claude.com/docs/en/desktop-linux
- CLI reference: https://code.claude.com/docs/en/cli-reference
- Claude Code overview: https://code.claude.com/docs/en/overview
- MCP local en Claude Desktop: https://support.claude.com/en/articles/10949351-getting-started-with-local-mcp-servers-on-claude-desktop
