# Evaluación de persistencia local / Local persistence evaluation

**Estado / Status:** investigación técnica; no constituye una decisión de arquitectura.  
**Alcance / Scope:** EAS Business Kit 1.0, almacenamiento local en navegador.  
**Coste / Cost:** fuentes y APIs de plataforma sin suscripción; no se añade ninguna dependencia.

## 1. Contexto

El plan maestro propone evaluar almacenamiento local estructurado (por ejemplo, IndexedDB), importación/exportación y recuperación. La rama main todavía no contiene una implementación funcional del producto: el README de projects/eas-business-kit declara expresamente que la implementación está pendiente. Por tanto, este documento registra criterios y pruebas previas; no afirma que exista persistencia implementada ni selecciona una tecnología.

The master plan proposes evaluating structured local storage (for example, IndexedDB), import/export, and recovery. The main branch does not yet contain a functional product implementation: the projects/eas-business-kit README explicitly states that implementation is pending. This document records evaluation criteria and tests only; it neither claims storage is implemented nor selects an architecture.

## 2. Alternativas / Options

| Opción / Option | Adecuada para / Suitable for | Límites / Limitations |
|---|---|---|
| Memoria (in-memory) | Estado temporal y prototipos / Temporary state and prototypes | Se pierde al cerrar o recargar / Lost on close or reload |
| Web Storage (localStorage) | Preferencias pequeñas y simples / Small, simple preferences | Síncrono; no es apropiado para registros de negocio grandes / Synchronous; unsuitable for larger business records |
| IndexedDB | Objetos estructurados, índices y operaciones transaccionales / Structured objects, indexes, transactional operations | API asíncrona y más compleja; cuotas y posible expulsión por el navegador / Async, more complex API; browser quota and eviction apply |

IndexedDB ofrece almacenamiento de objetos estructurados mediante transacciones y funciona sin conectividad, pero no proporciona sincronización con un servidor. La aplicación tendría que diseñar esa sincronización por separado si se aprobara en el futuro.

IndexedDB stores structured objects through transactions and can support offline use, but it does not provide server synchronization. Any future synchronization would require a separate design and approval.

## 3. Riesgos y requisitos / Risks and requirements

- **Cuotas y expulsión / Quotas and eviction:** el almacenamiento del navegador suele ser best-effort. Puede eliminarse por presión de espacio, limpieza del usuario, modo privado o límites del navegador. No prometer almacenamiento permanente.
- **Respaldo / Backup:** ofrecer exportación e importación verificables antes de confiar datos importantes a una única copia local. Validar formato, versión, tamaño, integridad y errores; no sobrescribir datos existentes silenciosamente.
- **Transacciones / Transactions:** mantener operaciones cortas y atómicas; gestionar errores, abortos, bloqueo de versiones y cierres de conexión.
- **Seguridad / Security:** no almacenar contraseñas, tokens de sesión ni secretos. Los datos de negocio locales no quedan cifrados automáticamente por IndexedDB; scripts del mismo origen pueden acceder a ellos. Evitar datos sensibles en Cache API y limpiar explícitamente cualquier caché sensible al cerrar sesión.
- **Privacidad / Privacy:** explicar qué permanece en el dispositivo, cómo borrar/exportar los datos y qué ocurre al usar un perfil compartido.
- **Compatibilidad / Compatibility:** probar navegadores de escritorio y móvil realmente soportados; detectar ausencia o fallo de IndexedDB y mostrar un error comprensible, sin descartar silenciosamente datos.
- **Accesibilidad e idiomas / Accessibility and languages:** los estados de guardado, error, exportación e importación deben ser anunciables por tecnologías de asistencia y traducidos ES/EN.

## 3.1 Persistencia solicitada y durabilidad / Requested persistence and durability

La API `navigator.storage.persist()` permite solicitar al navegador almacenamiento persistente para el origen. La solicitud puede ser denegada o concedida según las políticas del navegador; no debe tratarse como garantía universal ni sustituye las copias de seguridad. La aplicación debe consultar `navigator.storage.persisted()` cuando necesite conocer el estado y explicar al usuario qué significa.

The `navigator.storage.persist()` API lets an origin request persistent storage from the browser. The request may be denied or granted according to browser policy; it is not a universal guarantee and does not replace backups. The application should use `navigator.storage.persisted()` when it needs to check the current status and explain its meaning to users.

IndexedDB permite indicar una preferencia de durabilidad (`strict`, `relaxed` o `default`) al crear ciertas transacciones. Es una sugerencia al agente de usuario, no una promesa de que los datos sobrevivirán a fallos del dispositivo, limpieza del perfil, corrupción o eliminación por el usuario. No seleccionar `strict` por defecto sin medir su impacto y justificarlo según el tipo de dato.

IndexedDB transactions can accept a durability hint (`strict`, `relaxed`, or `default`). This is a user-agent hint, not a promise that data will survive device failure, profile cleanup, corruption, or user deletion. Do not choose `strict` by default without measuring its impact and justifying it for the data type.

## 4. Matriz de pruebas antes de elegir / Evaluation test matrix

1. Crear, leer, actualizar y eliminar un registro de prueba no sensible.
2. Verificar que una transacción abortada no deje una escritura parcial.
3. Cerrar y volver a abrir la aplicación y comprobar recuperación.
4. Simular API ausente, cuota excedida, error de apertura, bloqueo de versión y datos corruptos.
5. Exportar e importar un conjunto pequeño; comprobar igualdad de registros y rechazar archivos inválidos o versiones desconocidas.
6. Confirmar que una importación fallida no modifica los datos existentes.
7. Probar en Chrome/Chromium de escritorio y en al menos un navegador móvil objetivo.
8. Probar teclado, lector de pantalla, mensajes ES/EN y estados de error.
9. Verificar que logout y Service Worker no expongan ni sirvan contenido privado desde caché.

No marcar ningún caso como aprobado hasta ejecutar y registrar navegador, versión, pasos y resultado.

Do not mark any case as passed until the browser, version, steps, and result have been executed and recorded.

## 5. Criterios de decisión / Decision criteria

Una prueba de concepto aislada puede comparar IndexedDB con alternativas sin incorporar aún datos reales ni enlazarse a módulos. La selección final debe considerar tamaño y estructura previstos de los datos; necesidad de índices y transacciones; facilidad de respaldo y recuperación; comportamiento ante cuota, corrupción y migraciones; soporte de navegadores objetivo; privacidad, seguridad y experiencia accesible; complejidad de mantenimiento y ausencia de costes recurrentes.

La elección de tecnología, la política de retención, el cifrado, el formato definitivo de respaldo y cualquier sincronización remota siguen pendientes de validación/aprobación. Este documento no cambia esas decisiones.

A standalone proof of concept may compare IndexedDB with alternatives without introducing real business data or coupling it to product modules. The final choice must consider data size and shape, indexes and transactions, backup/recovery, quota and migration behavior, target browser support, privacy, accessibility, maintenance complexity, and recurring costs.

Technology selection, retention policy, encryption, final backup format, and any remote synchronization remain subject to validation/approval. This document does not change those decisions.

## 6. Referencias técnicas / Technical references

- MDN, IndexedDB API: https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API
- MDN, IndexedDB key characteristics and limitations: https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Basic_Terminology
- MDN, Using IndexedDB: https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB
- MDN, storage quotas and eviction: https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria
- OWASP, HTML5 Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html
- OWASP, Web Security Testing Guide — Service Workers: https://owasp.org/www-project-web-security-testing-guide/latest/4-Web_Application_Security_Testing/11-Client-side_Testing/18-Testing_Web_Storage
