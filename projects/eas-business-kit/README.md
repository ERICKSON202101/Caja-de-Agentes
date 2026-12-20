# EAS Business Kit 1.0

Base inicial de la aplicación web de EAS Business Kit. Esta entrega incluye la configuración básica del negocio, una primera capa PWA y una protección temporal de acceso para la vista previa; no representa todavía los 14 módulos del producto.

## Ejecutar localmente

Requiere Node.js 20 o posterior. Desde esta carpeta:

1. Crea un archivo local `.dev.vars` (está excluido de Git) con:
   - `EAS_PREVIEW_PASSWORD`: contraseña temporal de la vista previa.
   - `EAS_PREVIEW_SESSION_SECRET`: secreto aleatorio largo, distinto de la contraseña.
2. Ejecuta:

```sh
npx wrangler@4 dev
```

Abre la URL local que indique Wrangler. No abras directamente el archivo con `file://`: los service workers requieren un contexto seguro como HTTPS o localhost.

## Vista previa web protegida

La aplicación se sirve mediante Cloudflare Workers Static Assets. El Worker se ejecuta antes de resolver los recursos estáticos y exige autenticación en todas las rutas. Solo se publican los archivos de `public/`; las pruebas, documentación y código de servidor quedan fuera del directorio de assets.

En el panel de Cloudflare, crea un Worker desde este repositorio o inicia sesión con Wrangler. Configura las variables privadas sin incluirlas en Git:

```sh
npx wrangler@4 secret put EAS_PREVIEW_PASSWORD
npx wrangler@4 secret put EAS_PREVIEW_SESSION_SECRET
npx wrangler@4 deploy
```

Wrangler solicita cada valor de forma interactiva. No pegues secretos en commits, issues, comentarios o archivos versionados. Para desarrollo local, usa `.dev.vars` y nunca lo subas.

La protección falla cerrada (HTTP 503) si falta cualquiera de los dos secretos. Al iniciar sesión se crea una cookie HttpOnly, Secure y SameSite=Strict con vencimiento de 12 horas. Para cerrar la sesión, visita `/__auth/logout`. Cambiar la contraseña o el secreto invalida las sesiones anteriores.

La configuración prevista usa Workers Free: hasta 100.000 invocaciones del Worker por día y 10 ms de CPU por invocación; las solicitudes de recursos estáticos son gratuitas. Si se alcanza el límite gratuito, el Worker puede responder HTTP 429 hasta que se reinicie el cupo; no se debe cambiar a un plan de pago ni habilitar facturación para este proyecto sin autorización expresa. Consulta la documentación oficial de Cloudflare Workers Pricing y Limits.

La contraseña temporal es corta y compartida; úsala solo para probar esta pantalla sin datos reales ni confidenciales. Cámbiala por una frase larga antes de invitar a más personas o usar datos de negocio.

## Instalar como aplicación

1. Abre la aplicación desde localhost o una dirección HTTPS y completa el acceso.
2. En Chrome, abre el menú del navegador.
3. Selecciona **Instalar EAS Business Kit** o **Instalar página como aplicación**, si el navegador ofrece esa opción.
4. Abre la aplicación instalada desde el lanzador.

La disponibilidad del botón de instalación depende del navegador. La aplicación sigue siendo utilizable como sitio web si la instalación no está disponible.

## Estructura

- `public/index.html`: estructura semántica de la pantalla inicial.
- `public/manifest.webmanifest`: manifiesto PWA.
- `public/service-worker.js`: caché de recursos básicos para apertura posterior sin conexión.
- `public/assets/eas-icon.svg`: icono vectorial local.
- `public/src/styles.css`: estilos responsive e identidad visual inicial.
- `public/src/app.js`: traducciones, validación, persistencia local y registro del service worker.
- `worker.mjs` y `auth-gate.mjs`: servidor de acceso temporal y validación de sesión.
- `wrangler.jsonc`: configuración de Workers Static Assets.
- `tests/`: comprobaciones automatizadas.

## Estado y límites conocidos

- La configuración se almacena en `localStorage` del navegador y dispositivo actual.
- La caché offline conserva la interfaz básica; no sincroniza datos entre dispositivos.
- No existe sincronización en la nube, cuentas de usuario ni colaboración multiusuario.
- La contraseña temporal es compartida entre testers; no es un sistema de cuentas personales ni roles.
- No se garantiza respaldo automático; el usuario puede perder los datos si borra el almacenamiento del navegador.
- Los módulos de administración, ventas, inventario, finanzas y demás áreas aún no están implementados.
- Esta PWA no incluye todavía publicación en tiendas ni notificaciones.

## Verificación manual en navegador

1. Ejecutar Wrangler en modo local y abrir la URL HTTPS/localhost.
2. Comprobar que sin sesión aparece la pantalla de contraseña.
3. Introducir una clave incorrecta: debe rechazarse.
4. Introducir la clave correcta: debe abrir la aplicación y establecer una cookie segura.
5. Recargar: la sesión debe mantenerse durante su vigencia.
6. Visitar `/__auth/logout`: la sesión debe cerrarse.
7. Cambiar idioma y comprobar textos y etiquetas.
8. Enviar el formulario vacío: el primer campo inválido debe recibir foco, mostrar su error en el idioma activo y exponer `aria-invalid="true"`.
9. Corregir cada campo: su mensaje debe desaparecer y `aria-invalid` debe volver a `false`.
10. Cambiar idioma después de provocar errores: los estados de validación anteriores deben limpiarse.
11. Guardar un perfil válido y recargar: nombre y categoría deben mantenerse.
12. Abrir DevTools > Application y confirmar que el manifiesto y service worker se registran.
13. Comprobar el modo offline después de la primera carga autenticada.


## Manual browser verification (English)

1. Run Wrangler locally and open the HTTPS/localhost URL.
2. Confirm that the password screen appears without an active session.
3. Enter an incorrect password and confirm that access is rejected.
4. Enter the correct password and confirm that the app opens with a secure session cookie.
5. Reload the page and confirm that the session remains active during its validity period.
6. Visit `/__auth/logout` and confirm that the session ends.
7. Switch the language and check that all visible text and labels update.
8. Submit the empty form: the first invalid field should receive focus, show its error in the active language, and expose `aria-invalid="true"`.
9. Correct each field: its error message should disappear and `aria-invalid` should return to `false`.
10. Change the language after triggering validation errors and confirm that stale validation states are cleared.
11. Save a valid profile and reload the page; confirm that the business name and category remain available.
12. Open DevTools > Application and confirm that the manifest and service worker are registered.
13. After the first authenticated load, test the basic offline experience.


## Pruebas automatizadas

Desde esta carpeta, con Node.js 20 o posterior:

```sh
npm test
```

La suite comprueba estructura, paridad ES/EN, referencias de accesibilidad, estados `aria-invalid` y limpieza de errores, estilos responsive, manifiesto PWA, caché offline y lógica de autenticación. No sustituye las pruebas manuales en Chrome, móvil o lector de pantalla.

## Dependencias y licencias

La interfaz utiliza HTML, CSS y JavaScript nativos del navegador. Wrangler se usa únicamente como herramienta gratuita de desarrollo y despliegue; no se incorporan librerías de interfaz ni servicios de pago.
