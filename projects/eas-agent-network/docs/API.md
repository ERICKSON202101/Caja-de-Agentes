# EAS Agent Bridge — API v1

Estado: especificación inicial. Los endpoints son diseño, no implementación existente.

## Convenciones

- Base local: `http://127.0.0.1:8787/v1`.
- JSON UTF-8.
- Fechas UTC ISO-8601.
- IDs opacos con prefijos `agt_`, `tsk_`, `msg_`, `apr_`, `evt_`.
- POST de creación acepta `Idempotency-Key`.
- Errores usan `{ "error": { "code", "message", "request_id" } }`.
- Autenticación Bearer con scopes por rol.

## Endpoints mínimos del MVP

| Método | Ruta | Propósito |
|---|---|---|
| GET | /health | Liveness local |
| GET | /ready | DB y migraciones listas |
| POST | /agents/register | Registro con bootstrap |
| POST | /agents/{id}/heartbeat | Heartbeat del worker |
| GET | /agents | Lista de agentes autorizada |
| POST | /tasks | Crear tarea |
| GET | /tasks | Consultar/filtrar tareas |
| GET | /tasks/{id} | Detalle y estado |
| POST | /tasks/{id}/claim | Reclamo atómico con lease |
| POST | /tasks/{id}/status | Progreso y transición |
| POST | /tasks/{id}/artifacts | Registrar artefactos |
| POST | /messages | Enviar mensaje EAP |
| GET | /messages | Consultar mensajes autorizados |
| POST | /messages/{id}/ack | Acuse de recibo |
| POST | /approvals | Solicitar aprobación |
| GET | /approvals | Consultar pendientes |
| POST | /approvals/{id}/decision | Decisión autorizada |
| GET | /events | SSE, cuando se implemente |

## Reglas de comportamiento

- Claim debe ser atómico y garantizar que solo un worker obtenga el lease vigente.
- Toda transición de estado se valida contra la máquina de estados.
- Los cambios mutantes generan eventos de auditoría.
- Los artefactos grandes se guardan fuera de la base de datos; API conserva metadata, tamaño y SHA-256.
- Los mensajes se filtran por identidad, destinatario y permisos.
- La expiración del lease genera evento y requiere recuperación segura.
- Los endpoints de administración y rotación de credenciales no forman parte del primer MVP hasta definir el modelo de autoridad y bootstrap.

## Ejemplo: crear tarea

```json
{
  "title": "Revisar la arquitectura de EAP",
  "type": "review",
  "priority": 2,
  "assignee": "agt_claude_local",
  "instructions": "Revisar el contrato y entregar hallazgos reproducibles.",
  "acceptance_criteria": [
    "Listar hallazgos por severidad",
    "Identificar ambigüedades",
    "No modificar main"
  ],
  "constraints": {
    "no_secrets": true,
    "no_merge": true,
    "no_publish": true
  }
}
```

## MCP

El servidor MCP será una fachada sobre esta API. Las herramientas de lectura y escritura deben tener permisos diferenciados. La conexión desde ChatGPT depende de que el cliente y plan/entorno admitan el mecanismo MCP elegido; se debe probar antes de declarar la integración operativa.
