# EAS Business Kit 1.0

Base inicial de la aplicación web de EAS Business Kit. Esta entrega incluye la configuración básica del negocio y una primera capa PWA para instalarla en navegadores compatibles; no representa todavía los 14 módulos del producto.

## Ejecutar localmente

No se requieren dependencias ni proceso de compilación. Se necesita Node.js 18+ para las pruebas; para abrir la aplicación basta un servidor estático.

Desde la raíz del repositorio:

```sh
python3 -m http.server 4173 --directory projects/eas-business-kit
```

Abre http://localhost:4173 en Chrome o Chromium. En ChromeOS también puedes ejecutar el servidor desde el entorno Linux (Crostini) y abrir esa dirección en el navegador.

No abras directamente el archivo con `file://`: los service workers requieren un contexto seguro como HTTPS o localhost.

## Instalar como aplicación

1. Abre la aplicación desde localhost o una dirección HTTPS.
2. En Chrome, abre el menú del navegador.
3. Selecciona **Instalar EAS Business Kit** o **Instalar página como aplicación**, si el navegador ofrece esa opción.
4. Abre la aplicación instalada desde el lanzador.

La disponibilidad del botón de instalación depende del navegador y sus criterios de PWA. La aplicación sigue siendo utilizable como sitio web si la instalación no está disponible.

## Estructura

- `index.html`: estructura semántica de la pantalla inicial y enlace al manifiesto.
- `manifest.webmanifest`: nombre, icono, alcance y modo de visualización de la PWA.
- `service-worker.js`: caché de recursos básicos para apertura posterior sin conexión.
- `assets/eas-icon.svg`: icono vectorial local.
- `src/styles.css`: estilos responsive e identidad visual inicial.
- `src/app.js`: traducciones, validación, persistencia local y registro del service worker.
- `tests/`: comprobaciones automatizadas sin dependencias externas.

## Estado y límites conocidos

- La configuración se almacena en `localStorage` del navegador y dispositivo actual.
- La caché offline conserva la interfaz básica; no sincroniza datos entre dispositivos.
- No existe sincronización en la nube, autenticación, cuentas ni colaboración multiusuario.
- No se garantiza respaldo automático; el usuario puede perder los datos si borra el almacenamiento del navegador.
- Los módulos de administración, ventas, inventario, finanzas y demás áreas aún no están implementados.
- Esta PWA no incluye todavía publicación pública, distribución en tiendas ni notificaciones.
- Si el almacenamiento local no puede leerse o contiene JSON inválido, la pantalla informa del problema; no intenta reparar ni sobrescribir esos datos automáticamente.

## Verificación manual en navegador

1. Iniciar el servidor local con el comando anterior y abrir la página en Chrome.
2. Cambiar el idioma y comprobar textos y etiquetas.
3. Guardar un perfil válido y recargar: nombre y categoría deben mantenerse.
4. Abrir DevTools > Application y confirmar que el manifiesto y el service worker se registran.
5. Recargar una vez con conexión y luego activar modo offline en DevTools; la interfaz básica debe seguir abriendo desde la caché.
6. Comprobar la opción de instalación desde el menú de Chrome.
7. Intentar guardar con campos vacíos y verificar mensajes y foco.
8. Probar en móvil y escritorio; comprobar navegación por teclado y árbol de accesibilidad.

## Pruebas automatizadas

Desde la raíz del repositorio, con Node.js 18 o posterior:

```sh
node --test projects/eas-business-kit/tests/*.test.mjs
```

Las pruebas inspeccionan la estructura HTML, paridad ES/EN, referencias de accesibilidad, estilos responsive y configuración PWA. No sustituyen las pruebas manuales en Chrome, móvil o lector de pantalla.

## Dependencias y licencias

La aplicación utiliza HTML, CSS y JavaScript nativos del navegador, sin dependencias externas ni servicios de pago.
