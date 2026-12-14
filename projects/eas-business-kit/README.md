# EAS Business Kit 1.0

Base inicial de la aplicación web de EAS Business Kit. Esta entrega incluye la configuración básica del negocio, una primera capa PWA y una protección temporal de acceso para la vista previa; no representa todavía los 14 módulos del producto.

## Ejecutar localmente

No se requieren pasos de compilación. Para probar la aplicación y la protección de acceso se necesita Node.js 20 o posterior.

```sh
npm install
EAS_PREVIEW_PASSWORD='tu-clave-local' EAS_PREVIEW_SESSION_SECRET='genera-un-secreto-largo-y-aleatorio' npx vercel dev
```

Abre la URL local que indique Vercel CLI. No abras directamente el archivo con `file://`: los service workers requieren un contexto seguro como HTTPS o localhost.

## Acceso temporal de la vista previa

La protección se ejecuta en Vercel Routing Middleware antes de servir o recuperar del caché los archivos estáticos. La contraseña no está incluida en HTML, CSS, JavaScript ni en el repositorio.

Configura dos variables de entorno privadas en el proyecto Vercel:

- `EAS_PREVIEW_PASSWORD`: contraseña temporal elegida para la vista previa.
- `EAS_PREVIEW_SESSION_SECRET`: secreto aleatorio independiente, largo y privado para firmar sesiones.

No reutilices el secreto de sesión como contraseña. No publiques estos valores ni los incluyas en commits, capturas o logs. Si falta cualquiera de las variables, la vista previa responde con error 503 y no queda abierta por defecto.

Al iniciar sesión se crea una cookie HttpOnly, Secure y SameSite=Strict con vencimiento de 12 horas. Para cerrar la sesión, visita `/__auth/logout`. Cambiar la contraseña o el secreto invalida las sesiones anteriores. Esta contraseña corta es solo para pruebas temporales sin datos reales ni confidenciales; cámbiala por una frase larga antes de invitar a más personas o usar datos de negocio.

## Instalar como aplicación

1. Abre la aplicación desde localhost o una dirección HTTPS y completa el acceso.
2. En Chrome, abre el menú del navegador.
3. Selecciona **Instalar EAS Business Kit** o **Instalar página como aplicación**, si el navegador ofrece esa opción.
4. Abre la aplicación instalada desde el lanzador.

La disponibilidad del botón de instalación depende del navegador. La aplicación sigue siendo utilizable como sitio web si la instalación no está disponible.

## Estructura

- `index.html`: estructura semántica de la pantalla inicial y enlace al manifiesto.
- `manifest.webmanifest`: nombre, icono, alcance y modo de visualización de la PWA.
- `service-worker.js`: caché de recursos básicos para apertura posterior sin conexión.
- `assets/eas-icon.svg`: icono vectorial local.
- `src/styles.css`: estilos responsive e identidad visual inicial.
- `src/app.js`: traducciones, validación, persistencia local y registro del service worker.
- `middleware.mjs` y `auth-gate.mjs`: protección temporal de acceso en servidor.
- `tests/`: comprobaciones automatizadas sin dependencias de test externas.

## Estado y límites conocidos

- La configuración se almacena en `localStorage` del navegador y dispositivo actual.
- La caché offline conserva la interfaz básica; no sincroniza datos entre dispositivos.
- No existe sincronización en la nube, autenticación de usuarios, cuentas ni colaboración multiusuario.
- La contraseña temporal es compartida entre testers; no es un sistema de cuentas personales ni roles.
- No se garantiza respaldo automático; el usuario puede perder los datos si borra el almacenamiento del navegador.
- Los módulos de administración, ventas, inventario, finanzas y demás áreas aún no están implementados.
- Esta PWA no incluye todavía publicación en tiendas ni notificaciones.

## Verificación manual en navegador

1. Iniciar el servidor local y abrir la URL HTTPS/localhost.
2. Comprobar que sin sesión aparece la pantalla de contraseña.
3. Introducir una clave incorrecta: debe rechazarse.
4. Introducir la clave correcta: debe abrir la aplicación y establecer una cookie segura.
5. Recargar: la sesión debe mantenerse durante su vigencia.
6. Visitar `/__auth/logout`: la sesión debe cerrarse.
7. Cambiar idioma y comprobar textos y etiquetas.
8. Guardar un perfil válido y recargar: nombre y categoría deben mantenerse.
9. Abrir DevTools > Application y confirmar que el manifiesto y service worker se registran.
10. Comprobar el modo offline después de la primera carga autenticada.

## Pruebas automatizadas

Desde esta carpeta, con Node.js 20 o posterior:

```sh
npm test
```

Desde la raíz del repositorio:

```sh
node --test projects/eas-business-kit/tests/*.test.mjs
```

Las pruebas inspeccionan la estructura, paridad ES/EN, accesibilidad, estilos responsive, manifiesto PWA, caché offline y lógica de autenticación. No sustituyen las pruebas manuales en Chrome, móvil o lector de pantalla.

## Dependencias y licencias

La interfaz utiliza HTML, CSS y JavaScript nativos del navegador. La única dependencia de despliegue es `@vercel/functions`, usada para continuar la petición después de la verificación del middleware. No se incorporan servicios de pago ni librerías de interfaz.
