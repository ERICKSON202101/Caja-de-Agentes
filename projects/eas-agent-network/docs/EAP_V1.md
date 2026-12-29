# EAS Agent Protocol (EAP) v1

Estado: contrato inicial propuesto; debe convertirse en esquemas y pruebas de contrato antes del runtime.

## Propósito

Definir mensajes JSON interoperables para registro, heartbeat, tareas, progreso, resultados, comunicación directa, ACK y aprobaciones, sin depender del proveedor del modelo.

## Envelope

```json
{
  "eap_version": "1.0",
  "message_id": "msg_example",
  "conversation_id": "cnv_example",
  "task_id": "tsk_example",
  "parent_id": null,
  "ts": "2026-12-29T00:00:00Z",
  "from": "agt_opencode_local",
  "to": "agt_claude_local",
  "type": "message.direct",
  "priority": 3,
  "ttl_seconds": 3600,
  "requires_ack": true,
  "signature": {
    "alg": "HS256",
    "key_id": "key_example",
    "value": "base64url-signature"
  },
  "payload": {
    "text": "Revisa el diff asociado a esta tarea.",
    "refs": []
  }
}
```

Campos obligatorios: `eap_version`, `message_id`, `ts`, `from`, `type`, `payload`. `to` identifica un agente, un rol o un destino broadcast permitido. `task_id`, `conversation_id`, `parent_id`, prioridad, TTL, ACK y firma pueden ser opcionales según tipo y política.

## Tipos iniciales

- `agent.register`
- `agent.heartbeat`
- `task.assign`
- `task.claim`
- `task.status`
- `task.result`
- `message.direct`
- `message.ack`
- `approval.request`
- `approval.decision`
- `error`

## Estados de tarea

`queued` → `running` → `completed` | `failed`

Transiciones adicionales controladas:
- `running` → `blocked` → `running`
- `running` → `awaiting_approval` → `running`
- `queued`, `running`, `blocked` o `awaiting_approval` → `canceled`
- `running` → `queued` únicamente por expiración de lease o requeue autorizado.

Estados terminales: `completed`, `failed`, `canceled`.

## Entrega y duplicados

- `message_id` es único y sirve para deduplicación.
- Mensajes con `requires_ack=true` requieren `message.ack` correlacionado mediante `parent_id`.
- Reintentos usan backoff limitado y no deben ejecutar dos veces efectos no idempotentes.
- Las tareas usan leases con propietario y expiración; un worker debe detener trabajo si pierde el lease.
- La expiración del lease no demuestra que el proceso anterior se haya detenido. Antes de reasignar tareas con efectos externos, se requiere reconciliación o fencing token.

## Seguridad

- TLS obligatorio cuando el tráfico salga del host local.
- Autenticación por token de agente y permisos mínimos.
- HMAC-SHA256 opcional/obligatorio según la fase de implementación, con clave simétrica individual por agente y canonicalización inequívoca.
- No reutilizar el mismo secreto para autenticación y firma.
- Validar timestamp, versión, identidad, destinatario, tamaño y replay.
- No aceptar mensajes broadcast para operaciones mutantes.
- No almacenar secretos dentro del payload.

## Versionado

Cambios compatibles agregan campos opcionales. Cambios incompatibles incrementan versión mayor. El parser debe rechazar versiones mayores desconocidas y probar fixtures de compatibilidad.
