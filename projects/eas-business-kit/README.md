# EAS Business Kit 1.0

Base inicial de la aplicación web de EAS Business Kit. Esta entrega contiene únicamente la pantalla de configuración básica del negocio; no representa todavía los 14 módulos del producto.

## Ejecutar localmente

No se requieren dependencias ni proceso de compilación.

1. Descarga o clona el repositorio.
2. Abre `projects/eas-business-kit/index.html` en un navegador moderno.
3. Selecciona Español o English.
4. Completa el nombre y la categoría del negocio y guarda.

También puede servirse esta carpeta con cualquier servidor estático local.

## Estructura

- `index.html`: estructura semántica de la pantalla inicial.
- `src/styles.css`: estilos responsive e identidad visual inicial.
- `src/app.js`: traducciones, validación y persistencia local.

## Estado y límites conocidos

- La configuración se almacena en `localStorage` del navegador y dispositivo actual.
- No existe sincronización en la nube, autenticación, cuentas ni colaboración multiusuario.
- No se garantiza respaldo automático; el usuario puede perder los datos si borra el almacenamiento del navegador.
- Los módulos de administración, ventas, inventario, finanzas y demás áreas aún no están implementados.
- No se trata todavía de una PWA instalable.
- Si el almacenamiento local no puede leerse o contiene JSON inválido, la pantalla informa del problema en el área de estado; no intenta reparar ni sobrescribir esos datos automáticamente.

## Verificación manual

1. Abrir la página en escritorio y móvil.
2. Cambiar el idioma y comprobar textos y etiquetas.
3. Intentar guardar con el nombre vacío: debe aparecer un error asociado al campo y el foco debe volver al nombre.
4. Intentar guardar sin categoría: debe aparecer un error asociado a la lista y el foco debe volver a ella.
5. Guardar un perfil válido y recargar: nombre y categoría deben mantenerse.
6. Cambiar de idioma y guardar: los mensajes deben aparecer en el idioma seleccionado.
7. Para comprobar el error de lectura, introducir JSON inválido en la clave `eas-business-kit:business-profile` desde las herramientas del navegador y recargar; debe anunciarse el mensaje de error sin borrar automáticamente el valor.
8. Usar un lector de pantalla o inspeccionar el árbol de accesibilidad: cada campo debe anunciar su mensaje mediante `aria-describedby`.

## Pruebas automatizadas

Con Node.js 18 o posterior, desde la raíz del repositorio ejecuta:

`node --test projects/eas-business-kit/tests/*.test.mjs`

La suite comprueba el idioma y viewport, las claves ES/EN usadas por textos y placeholders, referencias de accesibilidad, selectores DOM, estilos responsive y ausencia de recursos remotos. Esta instrucción describe cómo ejecutar las pruebas; no implica que se hayan ejecutado en cada entorno.

## Dependencias y licencias

La base utiliza HTML, CSS y JavaScript nativos del navegador, sin dependencias externas. No se han incorporado bibliotecas de terceros.

La suite automatizada incluye siete comprobaciones estructurales y de consistencia. Ejecútala desde la raíz del repositorio con `node --test projects/eas-business-kit/tests/*.test.mjs` (Node.js 18 o posterior).
