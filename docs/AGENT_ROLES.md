# Equipo multiagente — Roles y coordinación

Los nombres de los proveedores son referencias de roles, no una dependencia obligatoria. El propietario puede sustituir o añadir agentes. La coordinación debe funcionar incluso cuando un agente no tenga conexión directa con GitHub.

## Roles propuestos

### 1. Coordinación y arquitectura — ChatGPT principal
- Mantener coherencia con el plan maestro y las decisiones.
- Dividir objetivos en tareas pequeñas y verificables.
- Proponer arquitectura e interfaces entre módulos.
- Revisar entregas y preparar el resumen de integración.
- Aplicar al repositorio los cambios aprobados y verificar su consistencia.
- No declarar finalizado lo que no haya sido probado.

### 2. Análisis e implementación asistida — Claude Free
- Participar mediante transferencia manual de contexto: documentos Markdown, fragmentos de código y archivos de la tarea.
- Revisar arquitectura, proponer soluciones, redactar código y generar parches o archivos descargables cuando la tarea lo permita.
- Devolver siempre los cambios como propuesta revisable; no se presupone acceso directo ni sincronización con GitHub.
- No afirmar que ha modificado el repositorio. El coordinador o el propietario incorporará los cambios después de revisarlos y probarlos.
- Trabajar con el contexto mínimo necesario y no recibir secretos ni datos sensibles.

### 3. Investigación y alternativas — Gemini u otro agente de investigación
- Investigar bibliotecas, estándares, compatibilidad y opciones de bajo costo.
- Priorizar fuentes oficiales y documentación actual.
- Comparar alternativas con ventajas, desventajas, licencias, costos y riesgos.
- No introducir dependencias ni cambiar arquitectura sin proponerlo primero.
- La importación de repositorios a Gemini puede ser una instantánea; comprobar el estado actual antes de cada análisis y no asumir sincronización continua.

### 4. Auditoría y QA — segundo agente independiente
- Revisar requisitos, errores, casos límite, seguridad y accesibilidad.
- Ejecutar pruebas sin asumir que el implementador está en lo correcto.
- Reportar hallazgos reproducibles con severidad y pasos.
- No aprobar su propio cambio.

### 5. Propietario y dirección del producto — Erickson
- Define prioridades y aprueba cambios de alcance.
- Decide precio, publicación, marca y compromisos comerciales.
- Autoriza acceso de colaboradores externos.
- Da aprobación final para publicar el producto.

## Flujo de trabajo
1. Coordinación crea o define una Issue con alcance y aceptación.
2. Se asigna un solo agente responsable de implementar o analizar.
3. Si el agente tiene acceso GitHub, trabaja en su rama y abre Pull Request. Si no, recibe el paquete de contexto y devuelve una propuesta, archivos o parche.
4. Un agente distinto revisa y prueba.
5. Coordinación verifica integración y documentación.
6. El propietario aprueba decisiones sensibles; los cambios se integran a `main` siguiendo las reglas del repositorio.

## Plantilla de traspaso entre agentes
- **Tarea / Issue:**
- **Objetivo:**
- **Contexto y decisiones relevantes:**
- **Archivos de referencia / versión:**
- **Archivos propuestos o modificados:**
- **Pruebas ejecutadas:**
- **Resultado:**
- **Limitaciones / riesgos:**
- **Siguiente acción recomendada:**

## Comunicación
GitHub Issues sirve para tareas y preguntas concretas; Pull Requests para revisar código; los documentos de `docs/` guardan decisiones duraderas. Para agentes sin acceso directo, se usa el procedimiento de `docs/EXTERNAL_AGENT_HANDOFF.md`. No depender de conversaciones privadas como única fuente de contexto.
