# Equipo multiagente — Roles y coordinación

Los nombres de los proveedores son referencias de roles, no una dependencia obligatoria. El propietario puede sustituir o añadir agentes.

## Roles propuestos

### 1. Coordinación y arquitectura — ChatGPT principal
- Mantener coherencia con el plan maestro y las decisiones.
- Dividir objetivos en tareas pequeñas y verificables.
- Proponer arquitectura e interfaces entre módulos.
- Revisar entregas y preparar el resumen de integración.
- No declarar finalizado lo que no haya sido probado.

### 2. Implementación — Claude u otro agente de código
- Implementar tareas asignadas en su propia rama.
- Respetar interfaces, convenciones y decisiones documentadas.
- Añadir pruebas y documentación junto al código.
- Abrir Pull Request; no fusionar directamente a `main`.

### 3. Investigación y alternativas — Gemini u otro agente de investigación
- Investigar bibliotecas, estándares, compatibilidad y opciones de bajo costo.
- Priorizar fuentes oficiales y documentación actual.
- Comparar alternativas con ventajas, desventajas, licencias, costos y riesgos.
- No introducir dependencias ni cambiar arquitectura sin proponerlo primero.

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
2. Se asigna un solo agente responsable de implementar.
3. El agente crea una rama y abre Pull Request.
4. Un agente distinto revisa y prueba.
5. Coordinación verifica integración y documentación.
6. El propietario aprueba decisiones sensibles; los cambios se integran a `main` siguiendo las reglas del repositorio.

## Plantilla de traspaso entre agentes
- **Tarea / Issue:**
- **Objetivo:**
- **Contexto y decisiones relevantes:**
- **Archivos modificados:**
- **Pruebas ejecutadas:**
- **Resultado:**
- **Limitaciones / riesgos:**
- **Siguiente acción recomendada:**

## Comunicación
GitHub Issues sirve para tareas y preguntas concretas; Pull Requests para revisar código; los documentos de `docs/` guardan decisiones duraderas. No depender de conversaciones privadas como única fuente de contexto.
