# IndexedDB proof of concept / Prueba de concepto IndexedDB

## Español

Experimento aislado para evaluar el manejo inicial de errores de IndexedDB. No está conectado a la aplicación, no migra datos de `localStorage` y no selecciona IndexedDB como arquitectura definitiva.

### Contenido

- `indexeddb-adapter.mjs`: apertura de una base experimental y operaciones de perfil (guardar, leer y eliminar).
- `indexeddb-adapter.test.mjs`: pruebas Node.js de validación de entrada y errores de disponibilidad/apertura.

### Ejecutar

Desde la raíz del repositorio, con Node.js 18 o posterior:

```sh
node --test projects/eas-business-kit/experiments/indexeddb-poc/indexeddb-adapter.test.mjs
node --check projects/eas-business-kit/experiments/indexeddb-poc/indexeddb-adapter.mjs
```

### Límites

Las cinco pruebas utilizan dobles mínimos para simular errores de la API; no prueban una implementación real de IndexedDB. Cubren API ausente, perfil inválido, error de apertura, excepción síncrona y cierre de una conexión que termina abriendo después de un evento `blocked`. No se han probado transacciones CRUD exitosas, bloqueo de versiones real entre pestañas, cuotas, cierre inesperado, exportación/importación, navegador móvil ni lector de pantalla. No utilizar con datos reales. La aplicación principal continúa usando su almacenamiento actual.

## English

Isolated experiment to evaluate initial IndexedDB error handling. It is not connected to the application, does not migrate `localStorage` data, and does not select IndexedDB as the final architecture.

### Contents

- `indexeddb-adapter.mjs`: opens an experimental database and exposes profile save, read, and delete operations.
- `indexeddb-adapter.test.mjs`: Node.js tests for input validation and API availability/open failures.

### Run

From the repository root, using Node.js 18 or later:

```sh
node --test projects/eas-business-kit/experiments/indexeddb-poc/indexeddb-adapter.test.mjs
node --check projects/eas-business-kit/experiments/indexeddb-poc/indexeddb-adapter.mjs
```

### Limitations

The five tests use minimal doubles to simulate API errors; they do not test a real IndexedDB implementation. They cover unavailable API, invalid profile data, open failure, synchronous exceptions, and closing a connection that succeeds after a `blocked` event. Successful CRUD transactions, real cross-tab version blocking, quotas, unexpected shutdown, export/import, mobile browsers, and screen readers have not been tested. Do not use with real data. The main application continues using its existing storage.
