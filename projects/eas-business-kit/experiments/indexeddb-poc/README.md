# IndexedDB proof of concept / Prueba de concepto IndexedDB

## Español

Experimento aislado para evaluar el manejo inicial de errores y el flujo CRUD de IndexedDB mediante un doble controlado. No está conectado a la aplicación, no migra datos de `localStorage` y no selecciona IndexedDB como arquitectura definitiva.

### Contenido

- `indexeddb-adapter.mjs`: apertura de una base experimental y operaciones de perfil (guardar, leer y eliminar).
- `indexeddb-adapter.test.mjs`: pruebas Node.js de validación, errores y operaciones CRUD contra un doble mínimo.

### Ejecutar

Desde la raíz del repositorio, con Node.js 18 o posterior:

```sh
node --test projects/eas-business-kit/experiments/indexeddb-poc/indexeddb-adapter.test.mjs
node --check projects/eas-business-kit/experiments/indexeddb-poc/indexeddb-adapter.mjs
```

### Límites

Las siete pruebas utilizan dobles mínimos; no prueban una implementación real del navegador. Cubren API ausente, perfil inválido, error de apertura, excepción síncrona, apertura tardía después de `blocked`, guardado/lectura y eliminación. El doble CRUD valida el flujo del adaptador, no la conformidad del motor IndexedDB. No se han probado bloqueo real entre pestañas, cuotas, cierre inesperado, exportación/importación, navegadores móviles ni lector de pantalla. No utilizar con datos reales. La aplicación principal continúa usando su almacenamiento actual.

## English

Isolated experiment to evaluate initial error handling and the IndexedDB CRUD flow using a controlled mock. It is not connected to the application, does not migrate `localStorage` data, and does not select IndexedDB as the final architecture.

### Contents

- `indexeddb-adapter.mjs`: opens an experimental database and exposes profile save, read, and delete operations.
- `indexeddb-adapter.test.mjs`: Node.js validation, error-handling, and CRUD-flow tests against a minimal mock.

### Run

From the repository root, using Node.js 18 or later:

```sh
node --test projects/eas-business-kit/experiments/indexeddb-poc/indexeddb-adapter.test.mjs
node --check projects/eas-business-kit/experiments/indexeddb-poc/indexeddb-adapter.mjs
```

### Limitations

All seven tests use minimal mocks; they do not exercise a real browser IndexedDB implementation. They cover unavailable API, invalid profile data, open failure, synchronous exception, late success after a `blocked` event, save/read, and delete. The CRUD mock validates adapter control flow, not IndexedDB engine conformance. Real cross-tab blocking, quotas, unexpected shutdown, export/import, mobile browsers, and screen readers remain untested. Do not use with real data. The main application continues using its existing storage.
