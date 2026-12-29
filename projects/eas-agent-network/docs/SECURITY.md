# EAS Agent Network — Seguridad y permisos

Estado: requisitos de diseño. No afirmar que los controles están implementados hasta probarlos.

## Principio de seguridad

La autonomía se concede mediante permisos técnicos mínimos, no mediante confianza en el prompt. Todo contenido procedente de Issues, repositorios, archivos, páginas web u otros agentes se trata como dato no confiable.

## Niveles de autonomía

- **L0 — Lectura:** consultar documentos, estado, analizar y planificar.
- **L1 — Workspace:** crear y modificar archivos dentro del workspace asignado.
- **L2 — Validación:** ejecutar pruebas permitidas, crear ramas y commits locales con auditoría.
- **L3 — Acción sensible:** push, PR, merge, despliegue, publicación, borrar recursos, cambiar credenciales o incurrir en gastos; requiere aprobación explícita del propietario según política.

Los niveles no deben confundirse con permisos implícitos del proveedor. Un worker solo puede ejecutar acciones autorizadas por controles del host y del Bridge.

## Controles obligatorios

- Un usuario del sistema sin privilegios root por worker.
- Workspace aislado por tarea; nunca trabajar directamente en `main`.
- Allowlist de comandos y herramientas, más sandbox/controles de sistema operativo.
- Restricción de red saliente cuando no sea necesaria.
- No montar directorios personales, claves SSH, perfiles del navegador ni archivos de credenciales en el workspace.
- No copiar `.env` reales ni secretos a prompts, logs o artefactos.
- Tokens individuales, scopes mínimos, almacenamiento local con permisos restrictivos y rotación/revocación.
- Separar token de autenticación de clave HMAC.
- Límite de tamaño, timeout, CPU/memoria y número de procesos.
- Redacción de secretos en logs.
- Auditoría de actor, acción, recurso, resultado y timestamp.
- Aprobaciones verificables antes de ejecutar cualquier operación protegida.

## Controles específicos de Claude Code

- Ejecutar en workspace aislado con herramientas explícitamente permitidas.
- En modo no interactivo, configurar comportamiento de permisos que deniegue solicitudes no autorizadas; no usar modos de omisión global de permisos.
- No confiar solo en el permission mode del modelo: los límites de archivos, red y procesos deben aplicarse también en el host.
- No exponer el token del Bridge al prompt ni al proceso del modelo si puede mantenerse en el worker cliente.
- No compartir configuración MCP con secretos en el repositorio.

## Aprobaciones

Una tarea en `awaiting_approval` no debe poder ejecutar la acción protegida. La autorización debe ser comprobada en el punto de ejecución, no solo en la interfaz o en el estado de la tarea. Las decisiones registran aprobador, acción, alcance, fecha y motivo. Una aprobación debe ser específica y no reutilizable para acciones diferentes.

## Protección contra doble ejecución

Leases y deduplicación ayudan, pero no bastan para procesos que sobreviven a la pérdida de conexión. Usar fencing tokens o mecanismo equivalente; cancelar y reconciliar procesos huérfanos antes de reasignar tareas con efectos. Las acciones externas deben ser idempotentes cuando sea posible.

## Host y red

- Bridge enlazado a `127.0.0.1` por defecto.
- No exponer SQLite ni puertos internos.
- Acceso remoto solo después de configurar TLS, autenticación, firewall y revisión de amenazas.
- Systemd con usuario no root y hardening donde sea compatible.
- Backup protegido y restauración probada.

## Amenazas principales

| Amenaza | Control |
|---|---|
| Prompt injection | Tratar contenido externo como no confiable; política fuera del prompt |
| Robo de token | Scopes mínimos, permisos de archivo, rotación y revocación |
| Comando destructivo | Sandbox, workspace aislado, no root, límites y aprobación |
| Fuga de secretos | No montar secretos, redacción, no incluirlos en contexto |
| Doble ejecución | Lease, fencing, idempotencia y reconciliación |
| Worker comprometido | Identidad individual, revocación y alcance mínimo |
| Abuso de costos/API | Límites de presupuesto/cuota, duración y aprobación |

## Criterio de aceptación

La seguridad no se considera terminada por documentación. Cada control debe tener pruebas negativas y positivas, evidencia de configuración y una revisión independiente antes de usar el sistema con repositorios o credenciales reales.
