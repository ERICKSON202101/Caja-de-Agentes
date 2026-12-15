# EAS AI Command Center — plan de implementación cloud

**Estado:** planificación preparada; despliegue todavía no iniciado.  
**Objetivo de costo:** US$0/mes para la infraestructura, sujeto a límites y disponibilidad de los planes gratuitos.  
**Plataforma base:** LibreChat.  
**Repositorio de coordinación:** `ERICKSON202101/Caja-de-Agentes`.

## 1. Objetivo

Disponer de un espacio privado accesible desde navegador donde se puedan configurar varios proveedores de IA, crear agentes especializados y coordinar tareas. Los agentes sin conexión directa con GitHub deben poder participar mediante entregas manuales o herramientas/API intermediarias.

LibreChat es la interfaz y puerta de entrada a los modelos. No ejecuta los modelos localmente ni incluye créditos de API. La colaboración autónoma entre modelos requiere configurar agentes, herramientas y flujos explícitos; instalar LibreChat por sí solo no hace que todos los modelos conversen automáticamente.

## 2. Infraestructura candidata

### Primera opción: Oracle Cloud Infrastructure — Always Free

Probar una instancia Ampere A1 ARM con una asignación objetivo de hasta 2 OCPU y 12 GB RAM, dentro de los límites Always Free y solo si hay capacidad en la región elegida.

Motivos:
- VM cloud que puede permanecer activa sin depender del Chromebook.
- Recursos de memoria/CPU superiores a los mínimos documentados por LibreChat.
- Docker Compose permite desplegar la aplicación y sus dependencias en una sola VM.

Condiciones y riesgos:
- La capacidad Always Free no está garantizada en todas las regiones o momentos.
- Oracle solicita una tarjeta de crédito/débito compatible para verificar la cuenta; puede aparecer una retención temporal de verificación.
- No se debe activar un plan de pago ni crear recursos facturables fuera de Always Free.
- Comprobar compatibilidad ARM64 de todas las imágenes Docker en la prueba de despliegue antes de dar el servidor por válido.
- Revisar periódicamente uso, límites, avisos y estado de la cuenta.

### Alternativa de prueba: Render Free

Solo para una demostración temporal. Sus servicios web gratuitos se duermen tras 15 minutos sin tráfico y el sistema de archivos local es efímero. No se considera alojamiento permanente ni apropiado para datos importantes.

## 3. Arquitectura inicial

- VM Ubuntu ARM64 en Oracle Cloud.
- Docker Engine + Docker Compose.
- LibreChat API/interfaz.
- MongoDB para cuentas, conversaciones y configuración.
- Meilisearch para búsqueda de conversaciones, si se activa.
- PostgreSQL + pgvector y RAG API para búsqueda en archivos, si se necesita.
- Caddy como proxy HTTPS cuando exista un nombre DNS válido.
- Copias de seguridad programadas y exportación de configuración sin secretos.

Mantener MongoDB, Meilisearch y PostgreSQL en la red privada de Docker. No publicar sus puertos en Internet.

## 4. Proveedores y costos

La instalación de LibreChat es software libre, pero las llamadas a modelos no son automáticamente gratuitas. Cada proveedor puede requerir cuenta, API key y facturación independiente.

Orden de incorporación:
1. Proveedores con cuotas gratuitas oficiales disponibles y vigentes en el momento de configurar.
2. Proveedores OpenAI-compatible que ofrezcan modelos gratuitos o cuotas de desarrollo.
3. Grok/xAI, Claude y OpenAI cuando el propietario disponga de acceso/API y haya revisado los costos.

No asumir que una suscripción de ChatGPT, Claude u otro producto de chat incluye créditos de API. No añadir claves reales a GitHub ni compartirlas en chats de agentes. Configurarlas como secretos/variables de entorno y establecer límites de gasto en cada proveedor cuando estén disponibles.

## 5. Seguridad obligatoria antes de abrir acceso

- Crear el primer usuario administrador con contraseña robusta y única.
- Desactivar el registro público después de crear las cuentas autorizadas.
- Usar HTTPS antes de enviar credenciales por una red pública.
- Permitir solo SSH administrativo y tráfico web HTTPS/HTTP necesario; restringir SSH por IP cuando sea viable.
- No exponer puertos de bases de datos ni paneles internos.
- Mantener actualizaciones de sistema, LibreChat e imágenes Docker.
- Guardar secretos fuera del repositorio, en un archivo de entorno protegido y con permisos restrictivos.
- Mantener copias de seguridad y probar restauración.
- No activar agentes con capacidad de ejecutar comandos, modificar repositorios o publicar sin permisos mínimos y aprobación humana.
- No reutilizar una contraseña compartida para la aplicación, servidor o proveedores.

## 6. Colaboración multiagente

Roles iniciales sugeridos:
- Coordinador: ChatGPT principal; divide tareas, consolida resultados y prepara entregas.
- Investigación: Grok/Gemini u otro proveedor configurado; compara alternativas y aporta fuentes.
- Desarrollo: Claude u otro modelo apto para programación; propone código y parches.
- QA: un segundo modelo independiente; busca errores, riesgos y casos límite.
- Propietario: Erickson; aprueba cambios de alcance, permisos, gastos y publicaciones.

Protocolo:
1. El coordinador formula una tarea con objetivo, contexto mínimo y criterios de aceptación.
2. Los agentes reciben la tarea mediante agentes/subagentes configurados o una integración explícita.
3. Cada agente entrega conclusiones, archivos o parches identificando qué probó realmente.
4. Un agente diferente revisa el resultado.
5. El coordinador integra cambios en una rama de trabajo y abre PR.
6. El propietario aprueba acciones sensibles.

Para agentes sin GitHub, mantener el flujo de transferencia manual descrito en `docs/EXTERNAL_AGENT_HANDOFF.md`. No afirmar sincronización automática si no existe un conector probado.

## 7. Fases de implementación

### Fase 0 — Preparación
- [x] Elegir LibreChat.
- [x] Elegir alojamiento cloud y objetivo de costo cero.
- [x] Revisar el repositorio y sus reglas de agentes.
- [x] Documentar la arquitectura y restricciones.
- [ ] Confirmar que el propietario puede crear/verificar una cuenta Oracle Cloud.
- [ ] Elegir región de inicio y comprobar disponibilidad Always Free.

### Fase 1 — Servidor
- [ ] Crear VM dentro de límites Always Free.
- [ ] Configurar Ubuntu, usuario administrativo y firewall.
- [ ] Instalar Docker Engine y Compose.
- [ ] Verificar arquitectura ARM64 y compatibilidad de imágenes.
- [ ] Configurar DNS y HTTPS.

### Fase 2 — LibreChat
- [ ] Desplegar mediante Docker Compose oficial.
- [ ] Crear usuario administrador.
- [ ] Desactivar registro abierto y revisar autenticación.
- [ ] Verificar persistencia de conversaciones y reinicios.
- [ ] Configurar copias de seguridad y restauración.

### Fase 3 — Modelos
- [ ] Incorporar un proveedor con cuota gratuita comprobada.
- [ ] Probar límites, latencia y estabilidad.
- [ ] Añadir proveedores restantes solo cuando haya credenciales y condiciones de costo claras.
- [ ] Documentar qué modelos funcionan y qué restricciones tienen.

### Fase 4 — Agentes
- [ ] Crear perfiles y roles de agentes.
- [ ] Configurar delegación/subagentes y herramientas.
- [ ] Crear una tarea de prueba que requiera investigación, propuesta y revisión independiente.
- [ ] Añadir integración GitHub con permisos mínimos, inicialmente lectura y PRs.
- [ ] Probar el procedimiento manual con un agente sin integración.

### Fase 5 — Operación
- [ ] Añadir monitorización básica, alertas y actualizaciones.
- [ ] Probar recuperación ante reinicio/fallo.
- [ ] Auditar permisos, exposición de red y costos.
- [ ] Documentar procedimiento de uso y mantenimiento.

## 8. Puertas de aprobación

No crear recursos de pago, cambiar a una cuenta Oracle de pago, contratar dominio, habilitar consumo facturable de APIs, abrir registros públicos, conceder permisos amplios a agentes, ni permitir publicaciones/cambios destructivos sin autorización explícita del propietario.

## 9. Criterios de aceptación

El centro se considera listo para pruebas cuando:
- La URL es accesible de forma segura desde Chromebook y teléfono.
- La cuenta está protegida y el registro público está cerrado.
- Las conversaciones y configuraciones sobreviven reinicios.
- Al menos un proveedor responde correctamente y su costo/límite está documentado.
- Dos agentes pueden completar una tarea coordinada con entregas visibles y revisión independiente.
- Las copias de seguridad pueden restaurarse.
- No hay secretos en el repositorio ni servicios internos expuestos públicamente.
