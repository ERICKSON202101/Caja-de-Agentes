# Registro de decisiones — EAS

Este documento separa decisiones confirmadas de propuestas pendientes. Actualizarlo cuando el propietario apruebe un cambio.

## Decisiones confirmadas — EAS Business Kit

- Nombre del producto: EAS Business Kit.
- Identidad visual: premium, negro, dorado y blanco.
- Público: pequeños negocios en general, adaptable a distintos sectores.
- Prioridad sectorial: negocios digitales y profesionales independientes.
- Idiomas: español e inglés.
- Alcance: los 14 módulos descritos en `MASTER_PLAN.md`.
- Formato de entrega: aplicación web y archivos descargables.
- Marca EAS por defecto, personalizable por el comprador.
- Datos guardados localmente o en nube según la herramienta y elección del usuario.
- Paquete único, completo, a precio fijo, con actualizaciones gratuitas.
- Manuales detallados.
- No lanzar hasta completar, integrar y probar los 14 módulos.
- No publicar ni modificar condiciones comerciales de Gumroad sin aprobación explícita.

## Decisiones confirmadas — EAS Agent Network

Estas decisiones fueron aprobadas por el propietario el 29 de diciembre de 2026:

- EAS Agent Network será una plataforma multiagente independiente de EAS Business Kit.
- Arquitectura híbrida, modular y distribuida, portable desde Debian local a un servidor Linux dedicado.
- Autonomía avanzada con límites técnicos, auditoría y aprobación humana para acciones sensibles.
- Comunicación directa entre agentes mediada por EAS Agent Bridge y comunicación durable mediante el repositorio compartido.
- EAS Agent Bridge será el centro operativo de registro, mensajería, tareas, eventos, aprobaciones y auditoría.
- EAS Agent Protocol (EAP) será el contrato común de comunicación.
- ChatGPT será coordinador estratégico y supervisor.
- OpenCode será el primer agente ejecutor local.
- Claude se incorpora como agente colaborador. Su integración automática queda sujeta a validar la interfaz real disponible en la instalación del propietario.
- Qoder queda como agente futuro.
- El repositorio GitHub conservará código, documentación, decisiones y evidencias duraderas; no será el bus de comunicación en tiempo real.
- No trabajar directamente sobre `main`; cada tarea se realizará en una rama aislada y verificable.
- No incluir secretos, tokens ni datos personales en Git.
- No declarar completada una integración, prueba o medida de seguridad sin evidencia reproducible.
- Publicar, fusionar, desplegar, borrar recursos, cambiar credenciales, acceder a secretos o generar gastos requiere autorización explícita del propietario.

## Propuestas técnicas pendientes de validación

- Python 3.11+ para Bridge, workers y CLI.
- SQLite en modo WAL para la primera versión; PostgreSQL como posible evolución.
- HTTP+JSON para API y SSE para eventos; WebSocket solo si una necesidad demostrada lo justifica.
- MCP local stdio como primera interfaz de coordinación, condicionado a la compatibilidad real del cliente ChatGPT y del entorno.
- Adaptadores independientes para OpenCode, Claude y futuros agentes.
- Aislamiento por tarea mediante worktrees/workspaces y controles del sistema operativo.
- Firma HMAC por agente además de autenticación por tokens, con ciclo de vida de claves definido antes de producción.
- Servicio local enlazado a 127.0.0.1 por defecto.

## Suposiciones que deben validarse antes de codificar

- Qué interfaz no interactiva y automatizable ofrece la instalación local de Claude; no asumir que Claude Desktop equivale a Claude Code o a un worker.
- Qué mecanismo de autenticación y uso permite cada proveedor/modelo, sus límites y posibles costos.
- Si ChatGPT puede conectarse al MCP local desde el cliente y entorno concretos del propietario.
- Qué controles de aislamiento están disponibles en el host Debian/ChromeOS y qué comandos deben quedar prohibidos.
- Cómo se recuperan tareas si un worker pierde conexión, expira su lease o se reinicia el Bridge.

## Propuestas técnicas anteriores — EAS Business Kit

- PWA como formato principal.
- HTML/CSS/JavaScript como stack inicial.
- IndexedDB para persistencia local.
- Exportación/importación en JSON, CSV, XLSX o PDF según el módulo.
- Modo offline donde sea viable y probado.
- Sincronización en nube opcional.

## Pendientes de decisión — EAS Business Kit

- Precio definitivo.
- Nombre final del repositorio de código del producto o confirmación de que vivirá bajo `projects/eas-business-kit/` en este repositorio.
- Arquitectura exacta de sincronización en nube.
- Reglas de permisos y perfiles multiusuario si se incluyen.
- Licencias de bibliotecas y componentes de terceros.
