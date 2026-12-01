# Prueba técnica de GPS

Objetivo: saber si el admin ve al cadete en el mapa con el celular bloqueado o con otra app encima, con la PWA y con Capacitor en Android.

Cómo medir: anotar hora de inicio y fin de cada prueba y consultar el resumen en el mapa del admin.

## Resultados

Las filas con origen "PWA" son las pruebas hechas por Tobías el 30/11/2026. Las filas con origen "nativa" son de la app de Android con el plugin de ubicación en segundo plano (parte 2b), medidas por Tobías el 30/11 y el 1/12/2026. Lo que no se midió dice "no medido".

- **iPhone:** iPhone 13, PWA agregada a la pantalla de inicio desde Safari (motor WebKit). Cadete 2.
- **Samsung:** Samsung Galaxy A22+, Chrome. Cadete 3. **Tuvo el ahorro de batería activado durante todas las pruebas de la PWA.**
- **Samsung, app nativa:** el mismo Samsung Galaxy A22+ (cadete 3) con la app "Cadetes (prueba)" instalada con el APK de la parte 2b (ver "Plugin usado"), permiso "Permitir siempre", notificación fija activa y frecuencia de 10 s con distancia 0. El ahorro de energía se indica en cada fila: en las demás estuvo apagado.

| Prueba | Dispositivo | Origen | Posiciones | Intervalo medio | Huecos > 60 s (cantidad / mayor) | Demora media | Precisión media | Batería (inicio → fin) | Observaciones |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| App abierta (pantalla encendida), ~20 min | iPhone | PWA | 1.187 | 1,019 s | 0 / — | 4,655 s (máx. 19,667 s) | 2,203 m | no medido | Rastreó sin cortes ni reanudaciones mientras la app estuvo abierta. 0 no visibles. |
| App abierta (pantalla encendida), ~20 min | Samsung | PWA | 1.300 (ventana superpuesta, ver nota) | 1,626 s | 1 / 881,953 s | 5,123 s (máx. 11,071 s) | 3,417 m | no medido | Rastreó sin cortes ni reanudaciones mientras la app estuvo abierta. El hueco de 881,953 s es de antes de que empezara la prueba del iPhone. 0 no visibles. |
| Pantalla bloqueada y WhatsApp encima | iPhone | PWA | 1.230 (ventana superpuesta, ver nota) | 1,849 s | 4 / 305,674 s | 4,746 s (máx. 19,667 s) | 2,34 m | no medido | **Deja de enviar posiciones** apenas la app pasa a segundo plano o se bloquea la pantalla. Al volver, el rastreo retoma solo y suma una reanudación o un pase a segundo plano. 0 no visibles. |
| Pantalla bloqueada y WhatsApp encima | Samsung | PWA | 1.679 (ventana superpuesta, ver nota) | 1,899 s | 5 / 881,953 s (el mismo de la prueba con la app abierta) | 5,28 s (máx. 81,675 s) | 3,897 m | no medido | **Deja de enviar posiciones** apenas la app pasa a segundo plano o se bloquea la pantalla. Al volver, el rastreo retoma solo y suma una reanudación o un pase a segundo plano. 0 no visibles. |
| Ahorro de batería | Samsung | PWA | — | — | — | — | — | no medido | Cubierta por las demás pruebas: el ahorro estuvo activado en todas. Con la app abierta rastrea igual; en segundo plano la PWA no rastrea, con o sin ahorro. Vuelve a importar en las pruebas con Capacitor (partes 2a y 2b). |
| Modo avión en medio | iPhone | PWA | 1.268 (ventana superpuesta, ver nota) | 2,217 s | 5 / 306,615 s | 4,79 s (máx. 22,591 s) | 2,43 m | no medido | Con modo avión **siguió enviando**: iOS deja el wifi encendido si estaba prendido antes. Al apagar el wifi, la PWA mostró "error de GPS" y dejó de obtener posiciones, así que no hubo nada que encolar. Pendiente: ver si es una limitación de Safari sin red (con modo avión y wifi apagado, al aire libre, mirar si Apple Maps sigue mostrando el punto azul en movimiento). |
| Modo avión en medio | Samsung | PWA | 1.781 (ventana superpuesta, ver nota) | 1,559 s | 5 / 315,774 s | 7,563 s (máx. 90,682 s) | 3,814 m | no medido | Hizo lo esperado: sin red, las posiciones quedaron en la cola y se enviaron al volver. |
| 1 h rastreando (batería) | iPhone | PWA | pendiente | pendiente | pendiente | pendiente | pendiente | pendiente | Observación preliminar: la batería bajó con normalidad durante las pruebas (no medido). |
| 1 h rastreando (batería) | Samsung | PWA | pendiente | pendiente | pendiente | pendiente | pendiente | pendiente | No medido. |
| App abierta (pantalla encendida), 10 min | Samsung | nativa | no medido | no medido | no medido | no medido | no medido | no medido | Sin resumen propio. Según Tobías, igual que con WhatsApp encima: sin huecos, una posición cada unos 10 s. |
| Pantalla bloqueada, 87 min (celular quieto, sin cable, ahorro de energía apagado) | Samsung | nativa | 549 (suma de los tramos) | 9 a 10,012 s según el tramo | 0 / — | 0,228 a 0,548 s según el tramo (máx. 0,614 s) | 1,631 a 2,6 m según el tramo | 79 % → 77 % | **87 minutos sin un solo hueco**, con la pantalla apagada todo el tiempo: el reposo profundo de Android (Doze) no cortó el servicio. Todas no visibles (llegaron en segundo plano). Resumen por tramos de 10 min en "Pantalla bloqueada, por tramos". |
| WhatsApp encima, 10 min | Samsung | nativa | 55 | 9,871 s | 0 / — | 0,226 s (máx. 0,782 s) | 5,211 m | no medido | **Funciona:** sigue enviando con la app en segundo plano. 40 no visibles. La primera posición es de las 15:27:16Z (la ventana empieza 15:26:17Z). |
| Ahorro de energía encendido, sin excepciones (pantalla bloqueada) | Samsung | nativa | no medido | no medido | no medido | no medido | no medido | no medido | Sin resumen propio. **El GPS deja de entregar posiciones** con la pantalla bloqueada: el contador quedó en 43 / 43 antes y después del bloqueo. En `adb logcat` el servicio siguió vivo (`PARTIAL_WAKE_LOCK 'BackgroundGeolocation::LocationWakeLock'`), el plugin detectó la falta de posiciones (`Location watchdog timed out, restarting updates`) y volvió a pedirlas al GPS (`gps provider added registration … @+10s HIGH_ACCURACY`), pero no llegó ninguna. |
| Ahorro de energía encendido, con excepciones (pantalla bloqueada), ~14 min | Samsung | nativa | 1 | — | no medido | no medido | no medido | no medido | Excepciones: Batería → "Sin restricciones" y "Aplicaciones que nunca se suspenden". Una sola posición en casi 14 minutos (15:58:03Z, probablemente al desbloquear). **Las excepciones no alcanzan:** con el ahorro de energía encendido, el sistema corta la ubicación con la pantalla bloqueada. |
| Modo avión en medio | Samsung | nativa | 19 | 9,044 s | 0 / — (entre posiciones) | 55,373 s (máx. 133,812 s) | 2,995 m | no medido | **La cola funciona:** sin red, las posiciones quedaron guardadas y se enviaron al volver la señal, con su hora original. 0 no visibles. Entre el inicio (15:37:17Z) y la primera posición (15:40:03Z) no hay posiciones. Explicación probable, no verificada: sin red el GPS no tiene asistencia por internet y tarda unos minutos en ubicarse solo con satélites, más adentro de una casa. |
| 1 h rastreando (batería) | Samsung | nativa | ver "Pantalla bloqueada, 87 min" | — | — | — | — | 79 % → 77 % en 87 min | Cuenta la prueba con la pantalla bloqueada: 2 % de batería en 87 minutos rastreando con una posición cada 10 s. |

En las pruebas de la PWA, `no_visibles` dio 0: el navegador no entrega posiciones con la página oculta. No es que las capture y las marque como no visibles.

Con la app nativa, `visible` dice si la app estaba a la vista cuando la posición llegó a la página: las no visibles son las que llegaron en segundo plano, o sea la prueba de que el plugin sigue rastreando.

Criterio de aceptación de la parte 2b: con la pantalla bloqueada 20 minutos, sin huecos de más de 60 s, al menos con la app en "Aplicaciones que nunca se suspenden". Con modo avión, las posiciones se envían al volver la señal con su hora original (demora alta, sin huecos).

**Resultado:** cumple con el ahorro de energía apagado (87 minutos bloqueada sin huecos) y con modo avión (demora alta, sin huecos entre posiciones). Con el ahorro de energía encendido **no cumple**, ni siquiera con la app en "Sin restricciones" y en "Aplicaciones que nunca se suspenden".

### Nota: ventanas superpuestas y horas

Cada resumen se pidió con una ventana de una hora que incluye las pruebas anteriores. **Solo la prueba con la app abierta del iPhone tiene números propios y limpios.** En las demás filas, los números mezclan esa prueba con las anteriores: sirven como referencia, y lo que responde la pregunta es lo observado (columna "Observaciones").

| Prueba | Dispositivo | Ventana del resumen (UTC) |
| --- | --- | --- |
| App abierta | iPhone | 15:30:10Z–16:30:10Z (posiciones entre 16:06:36Z y 16:26:44Z) |
| App abierta | Samsung | 15:31:08Z–16:31:08Z (posiciones entre 15:51:30Z y 16:26:42Z) |
| Pantalla bloqueada y WhatsApp encima | iPhone | 15:45:01Z–16:45:01Z |
| Pantalla bloqueada y WhatsApp encima | Samsung | 15:45:23Z–16:45:23Z |
| Modo avión en medio | iPhone | 15:53:34Z–16:53:34Z |
| Modo avión en medio | Samsung | 15:53:46Z–16:53:46Z |

### Ventanas de la app nativa

Cada fila nativa lleva el resumen de **su propia ventana**: `desde` = inicio y `hasta` = fin de esa prueba, sin superponerse con las demás (en la PWA se mezclaron, ver la nota de arriba). Las horas, en hora de Argentina con segundos; en el panel del mapa o en la URL con la zona, por ejemplo `desde=2026-12-01T13:06:00-03:00&hasta=2026-12-01T13:26:00-03:00`. Entre paréntesis, la misma hora en UTC, como la devuelve la API.

| Prueba | Inicio | Fin | Batería (inicio → fin) | Registro nativo / recibidas por JS | Pasó a segundo plano / reanudaciones |
| --- | --- | --- | --- | --- | --- |
| App abierta (pantalla encendida), 10 min | no medido | no medido | no medido | no medido | no medido |
| Pantalla bloqueada, 87 min | 30/11 21:54:46 (1/12 00:54:46Z) | 30/11 23:21:46 (1/12 02:21:46Z) | 79 % → 77 % | no medido | no medido |
| WhatsApp encima, 10 min | 1/12 12:26:17 (15:26:17Z) | 1/12 12:36:17 (15:36:17Z) | no medido | no medido | no medido |
| Ahorro de energía encendido, sin excepciones | 30/11, alrededor de 21:45 (sin resumen propio) | no medido | no medido | 43 / 43, antes y después del bloqueo | no medido |
| Ahorro de energía encendido, con excepciones | 1/12 12:45:00 (15:45:00Z) | 1/12 12:58:46 (15:58:46Z) | no medido | no medido | no medido |
| Modo avión en medio | 1/12 12:37:17 (15:37:17Z) | 1/12 12:42:55 (15:42:55Z) | no medido | no medido | no medido |
| 1 h rastreando (batería) | la de "Pantalla bloqueada, 87 min" | ídem | 79 % → 77 % | no medido | no medido |

### Pantalla bloqueada, por tramos

La prueba larga con la pantalla bloqueada (celular quieto, sin cable, ahorro de energía apagado), con un resumen por cada tramo de 10 minutos. Horas en UTC del 1/12 (21:54 a 23:21 del 30/11 en Argentina).

| Tramo (UTC) | Posiciones | Intervalo medio | Huecos > 60 s | Demora media / máx. | Precisión media | No visibles |
| --- | --- | --- | --- | --- | --- | --- |
| 00:54:46–01:04:46 | 67 | 9,015 s | 0 | 0,231 s / 0,309 s | 1,631 m | 67 |
| 01:04:46–01:14:46 | 66 | 9 s | 0 | 0,231 s / 0,387 s | 1,653 m | 66 |
| 01:14:46–01:24:46 | 67 | 9 s | 0 | 0,23 s / 0,276 s | 1,703 m | 67 |
| 01:24:46–01:34:46 | 67 | 9,015 s | 0 | 0,232 s / 0,333 s | 1,706 m | 67 |
| 01:34:46–01:44:46 | 66 | 9 s | 0 | 0,228 s / 0,296 s | 1,72 m | 66 |
| 01:44:46–01:54:46 | 63 | 9,485 s | 0 | 0,371 s / 0,614 s | 2,124 m | 63 |
| 01:54:46–02:04:46 | 60 | 10,012 s | 0 | 0,548 s / 0,611 s | 2,6 m | 60 |
| 02:04:46–02:14:46 | 60 | 10,011 s | 0 | 0,545 s / 0,606 s | 2,6 m | 60 |
| 02:14:46–02:21:46 | 33 | 10,012 s | 0 | 0,543 s / 0,577 s | 2,6 m | 33 |

La API devuelve las horas en UTC (terminan en `Z`). Argentina es UTC−3: 16:06:36Z son las 13:06:36 en Argentina. Para pedir un resumen con hora local, se escribe la zona en la fecha, por ejemplo `desde=2026-11-30T13:06:00-03:00` (en la URL, si la zona fuera con `+`, va como `%2B`).

## Hallazgos de la PWA

- **Frecuencia:** con la app abierta, los navegadores entregan alrededor de una posición por segundo (intervalo medio de 1,019 s en el iPhone). Es demasiado para el producto: 3.600 posiciones por hora por cadete. Para el MVP, filtrar en la cola y guardar una posición solo si pasaron 10 s desde la última o si el cadete se movió más de 20 m. En la parte 2b, el plugin nativo quedó en 10 s con distancia 0 (ver "Frecuencia" en "Rastreo en segundo plano").
- **iPhone y Android entregan a distinto ritmo:** el Samsung (Chrome) mandó más posiciones que el iPhone (WebKit). Parte se explica porque el Samsung empezó 15 minutos antes. Falta confirmarlo con los dos quietos 5 minutos.
- **En iPhone todos los navegadores usan WebKit**, así que el resultado es el mismo con Safari o con Chrome.
- **Demora:** la media de 4 a 5 s es la esperable con envío por lotes cada 10 s.

## Hallazgos de la app nativa

- **El envío desde segundo plano funciona sin token:** `CapacitorHttp` manda la cookie de sesión y el servidor responde 204 con la pantalla bloqueada. No hace falta el token de dispositivo ni cambiar la autenticación.
- **El JavaScript de la página sigue despierto** con la pantalla bloqueada: los logs muestran `posición del plugin` y `envío OK` con `visible false`.
- **`dropped delivery - too fast` en `logcat` es normal:** el GPS calcula una posición por segundo y Android descarta las que llegan antes de los 10 s pedidos.
- **El ahorro de energía corta la ubicación** aunque la app tenga excepciones. Para el MVP: detectar el modo de ahorro y avisarle al cadete al empezar el turno; en el mapa, mostrar a ese cadete con su última posición conocida.
- **El rastreo depende de que la pantalla de rastreo esté abierta:** si el cadete navega a otra pantalla o la app se cierra, la cola en JS se detiene. Para el MVP: el rastreo tiene que vivir en toda la app (o enviarse desde el lado nativo).
- **El mapa del admin se queda "clavado" si la compu se suspende:** al volver mostraba "hace 10 min" aunque el celular había enviado todo. Para el MVP: al volver a estar visible, reconectar y pedir los datos en el momento, y mostrar "Sin conexión desde HH:MM" en lugar de la última posición como si fuera actual.

## Conclusiones

**PWA (partes 1a y 1b):** la PWA no rastrea en segundo plano ni con la pantalla bloqueada, ni en iPhone ni en Samsung: el navegador deja de entregar posiciones. Con la app abierta rastrea bien (precisión media de 2 a 4 m, alrededor de una posición por segundo, demora media de unos 5 s). Para rastrear con el celular en el bolsillo hace falta una app nativa: se prueba con Capacitor en Android (partes 2a y 2b). En iPhone, sin app nativa, el rastreo queda limitado a la app abierta y a los momentos clave del pedido.

**Capacitor en Android:** la app nativa con `@capgo/background-geolocation` rastrea con la pantalla bloqueada y con otra app encima: 87 minutos sin huecos, una posición cada 9 a 10 s, demora menor a 1 s y 2 % de batería. El envío con `CapacitorHttp` usa la cookie de sesión sin cambios en el backend, y la cola guarda las posiciones sin red. La única condición es que **el ahorro de energía esté apagado**: con el ahorro encendido el sistema corta la ubicación, aun con excepciones para la app. En iPhone, sin app nativa, el rastreo queda limitado a la app abierta y a los momentos clave del pedido.

## App de Android

Partes 2a y 2b. La app "Cadetes (prueba)" (`ar.lss.cadetes.spike`) es la PWA de siempre dentro de una app de Android hecha con Capacitor. Está en `mobile/` y el APK se compila en GitHub Actions (`.github/workflows/android-apk.yml`).

- **Parte 2a:** la ubicación sale del WebView (`watchPosition`), igual que en el navegador, con `origen: "pwa"`. Se corta con el celular bloqueado.
- **Parte 2b:** con un APK de la 2b, "Rastreo (prueba)" usa el plugin `@capgo/background-geolocation`, que rastrea desde un servicio en primer plano con una notificación fija, con `origen: "nativa"`. Ver "Rastreo en segundo plano (parte 2b)". Con un APK de la 2a la página sigue usando `watchPosition`.

### Resultados de la parte 2a en el Samsung

Pruebas hechas por Tobías el 30/11/2026 en el Samsung Galaxy A22+.

- **Instalación e inicio de sesión:** la app se instala con el APK del workflow y se inicia sesión como cadete sin problemas.
- **App abierta:** rastrea y las posiciones llegan al mapa del admin.
- **Celular bloqueado:** el rastreo se corta igual que en la PWA. Era lo esperado: en la 2a la ubicación todavía sale del WebView (`watchPosition`), que deja de entregar posiciones cuando la app no está a la vista.
- **Notificaciones dentro de la app:** la pantalla principal no mostró ningún aviso claro sobre las notificaciones. Se confirmó en las pruebas de la 2b (ver "Resultados de la parte 2b en el Samsung").

### Resultados de la parte 2b en el Samsung

Pruebas hechas por Tobías el 30/11 y el 1/12/2026 con el APK de la 2b. Los números están en "Resultados" (filas "nativa") y las conclusiones en "Conclusiones" y "Hallazgos de la app nativa".

- **Web Push dentro de la app:** al volver de la pantalla de rastreo, la app mostró que las notificaciones push no son soportadas por el navegador. Confirma el hallazgo: en la app nativa el push tiene que ser nativo (FCM). Ver "Web Push dentro de la app".
- **Botón "atrás":** saca de la pantalla de rastreo o cierra la app, y con eso deja de funcionar la cola en JS. Para medir hay que salir con el botón de encendido o el de inicio.

### Opción elegida: A (la app abre la URL del servidor)

La app no empaqueta el frontend: abre la PWA desde la URL de Railway (`server.url` en `mobile/capacitor.config.js`). La URL sale de la variable `CADETES_SERVER_URL` cuando se corre `npx cap sync android`; en GitHub Actions es una variable del repo. Si falta o no empieza con `https://`, `cap sync` falla con un mensaje que lo explica.

Por qué A y no B (empaquetar el frontend y llamar a la API):

- El frontend no tiene build: son archivos estáticos que sirve el servidor Go. Con A no hay nada que compilar ni copiar.
- El origen es el mismo que en el navegador, así que la cookie de sesión (`HttpOnly; Secure; SameSite=Lax`) y `http.CrossOriginProtection` funcionan sin tocar el backend. Con B la app tendría otro origen (`https://localhost`), y habría que resolver CORS y cookies entre sitios.
- Capacitor lo presenta como opción de desarrollo. Para la prueba alcanza; para producción habría que volver a evaluarlo.

Cómo funciona por dentro (revisado en el código de `@capacitor/android` 8.6.3):

- **Ubicación en la 2a (y en un APK sin el plugin):** cuando la página llama a `navigator.geolocation.watchPosition`, el WebView de Capacitor pide el permiso de Android (ubicación aproximada y precisa) y se lo pasa a la página. Solo hace falta declarar `ACCESS_COARSE_LOCATION` y `ACCESS_FINE_LOCATION` en `AndroidManifest.xml`.
- **Ubicación en la 2b:** la da el plugin `@capgo/background-geolocation` (ver "Rastreo en segundo plano (parte 2b)").
- **Plugins desde la página (`web/static/js/nativo.js`):** la página no puede importar `@capacitor/core` ni el paquete del plugin, porque el frontend de la prueba no tiene bundler y la app lo abre desde el servidor. Por eso `nativo.js` llama a los plugins con `Capacitor.nativeCallback` y `Capacitor.nativePromise`, funciones **internas** de Capacitor que el puente agrega a `window.Capacitor` y que `registerPlugin` usa por dentro. Se hace así **solo porque la prueba no tiene bundler**: en el MVP, con Vite, se usa `@capacitor/core` (`registerPlugin`) y el paquete del plugin, que son la API pública. `Capacitor.PluginHeaders` lista los plugins nativos del APK: así la página sabe si el APK trae el plugin.
- **Sesión:** Capacitor pide cada página HTML por su cuenta (para agregarle su código) y en ese pedido manda las cookies del WebView. Los `fetch` a la API salen directo del WebView. La app tiene sus propias cookies: la primera vez hay que iniciar sesión aunque ya esté abierta en Chrome.
- **"Corre en":** Capacitor agrega `window.Capacitor` a las páginas que abre, también desde `server.url`. `rastreo.js` usa `window.Capacitor?.isNativePlatform()` sin importar `@capacitor/core`.
- **Lo que se ve es lo deployado:** la app muestra la PWA que está en Railway (la rama por defecto). Un cambio en la PWA llega a la app con el deploy, sin recompilar el APK; un cambio en `mobile/` (config, manifest, íconos) sí necesita un APK nuevo.
- **Sin conexión al abrir:** se ve una página local (`mobile/www/sin-conexion.html`, `server.errorPath`) con un botón para reintentar. No se llama `index.html` porque Capacitor la sirve en el mismo host que la PWA y taparía el `/index.html` del servidor.

### Versiones

| Pieza | Versión | Por qué |
| --- | --- | --- |
| Capacitor (`@capacitor/core`, `cli`, `android`) | 8.6.3, fija | La tarea pide la 8. La 9.0.0 salió el 30/11/2026, el mismo día de esta parte. |
| `@capgo/background-geolocation` | 8.6.5, fija | Parte 2b. La versión 8 va con Capacitor 8; 8.6.5 es la última (19/11/2026). Ver "Plugin usado". |
| Node | 22 | Capacitor 8 pide `>=22`. |
| JDK | 21 (Temurin) | Capacitor 8 compila con Java 21. |
| Gradle | 8.14.3 (wrapper) | La que trae la plantilla de Capacitor 8. |
| Android Gradle Plugin | 8.13.0 | Ídem. |
| SDK de Android | compileSdk y targetSdk 36, minSdk 24 (Android 7) | Ídem. |

### Web Push dentro de la app

El WebView de Android no tiene `PushManager` ni `Notification`, así que dentro de la app el Web Push no está disponible. La pantalla principal del cadete debería mostrar "Este navegador no soporta notificaciones push." en vez del botón "Activá las notificaciones". En la prueba del 30/11 no se vio ningún aviso claro. En las pruebas de la 2b se confirmó: al volver de la pantalla de rastreo, la app mostró que las notificaciones push no son soportadas por el navegador.

**Hallazgo para decidir el alcance del MVP:** si el cadete usa la app nativa, el push también tiene que ser nativo: Firebase Cloud Messaging con `@capacitor/push-notifications`, que requiere un proyecto de Firebase (y que el backend mande por FCM además de, o en vez de, Web Push). No se implementa en la prueba.

### Rastreo en segundo plano (parte 2b)

**Servicio en primer plano.** En Android, una app solo puede seguir usando la ubicación con la pantalla bloqueada o con otra app encima si corre un *servicio en primer plano* de tipo `location`, y ese servicio tiene que mostrar una notificación fija mientras dure. Es esperado, no un error. El plugin lo arranca con "Empezar" y lo para con "Detener". La notificación dice **"Cadetes: rastreo activo"**, con el ícono `drawable/ic_rastreo` (vectorial: el plugin avisa que un ícono con fondo hace que se pueda descartar con el dedo) y el canal "Rastreo" (`strings.xml`).

**Permisos** (`mobile/android/app/src/main/AndroidManifest.xml`). Android junta el manifiesto de la app con el de cada librería; el paso "Permisos y servicios del APK" del workflow muestra el resultado y falla si no es el decidido.

| Permiso | Para qué | Lo declara |
| --- | --- | --- |
| `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION` | ubicación precisa (el diálogo "Mientras la app está en uso") | la app y el plugin |
| `ACCESS_BACKGROUND_LOCATION` | "Permitir todo el tiempo" (Android 10+) | la app: el plugin no lo declara |
| `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_LOCATION` | el servicio en primer plano de tipo ubicación | el plugin |
| `POST_NOTIFICATIONS` | mostrar la notificación fija (Android 13+) | el plugin |
| `WAKE_LOCK` | el servicio mantiene el procesador despierto mientras rastrea | el plugin y WorkManager |
| `INTERNET` | el envío | la app (Capacitor) |
| `ACCESS_NETWORK_STATE` | lo usa WorkManager, una librería que el plugin trae para las geovallas, para saber si hay red. Se deja: sacarlo podría romper WorkManager, y solo dice si hay conexión | WorkManager |

| `ar.lss.cadetes.spike.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION` | permiso interno de AndroidX: solo la propia app lo tiene y no le pide nada al usuario | AndroidX (`androidx.core`) |

Se sacan del manifiesto final (`tools:node="remove"`) los dos receptores de geovallas del plugin y `RECEIVE_BOOT_COMPLETED` (volver a registrar geovallas al prender el teléfono): las geovallas están fuera de la prueba.

El manifiesto final también tiene servicios y receptores de WorkManager (`SystemJobService`, `SystemForegroundService`, `RescheduleReceiver`…) y de AndroidX (`ProfileInstallReceiver`, `MultiInstanceInvalidationService`). Los trae cada librería y no piden permisos nuevos. El servicio del rastreo es `BackgroundGeolocationService`, con `foregroundServiceType="location"`. Comprobado en el run del workflow del 30/11 (paso "Permisos y servicios del APK").

**Permisos en dos pasos.** Desde Android 11 el diálogo de ubicación ofrece solo "Mientras la app está en uso"; "Permitir todo el tiempo" se elige en Ajustes. Al tocar "Empezar" en la app, la pantalla:

1. Pide la ubicación (diálogo de Android: "Mientras la app está en uso", con "Ubicación precisa"). Sin esto no arranca.
2. Si falta "todo el tiempo", muestra una explicación (por qué y cómo) con "Ir a Ajustes" y "Ahora no". "Ir a Ajustes" abre la pantalla de permiso de ubicación de la app; al volver con "atrás", sigue.
3. Pide las notificaciones (Android 13+), para que se vea la notificación fija.
4. Arranca el plugin.

Con "Ahora no" igual rastrea: un servicio en primer plano que arrancó con la app a la vista puede usar la ubicación con "mientras se usa". Lo que no puede es volver a arrancar solo si Android lo cierra. La fila "Permisos" de la pantalla muestra cómo quedó.

**Frecuencia.** En `RASTREO_NATIVO` de `web/static/js/nativo.js`, el único lugar: `minIntervalMs: 10000` y `distanceFilter: 0`. El plugin pasa los dos valores a Android, que exige que se cumplan **a la vez** (no "10 s o 10 m"): con distancia mayor a 0, un cadete parado no manda nada y aparecen huecos. Por eso va una posición cada 10 s, también parado. Como la página sale del servidor, cambiar estos valores no necesita un APK nuevo.

**Envío.** Cada posición entra en la misma cola de la parte 1b (`cola-posiciones.js`, con `localStorage` y reintento cada 10 s) con `origen: "nativa"`. En la app, la cola envía con **CapacitorHttp** en vez de `fetch` (ver "Diagnóstico del envío"), y cada posición nueva dispara un envío, por si Android demora los temporizadores de la página en segundo plano.

**Registro nativo.** El plugin guarda cada posición en un archivo del celular (`locationLog`), escrito desde el código nativo, aunque la página esté dormida. En la prueba solo se cuenta: la fila "Registro nativo / recibidas por JS" compara cuántas guardó el plugin con cuántas llegaron a la página desde "Empezar" (que vacía el registro). Si el registro tiene más, la página estuvo dormida y esas posiciones no se enviaron. En las mediciones la página siguió despierta con la pantalla bloqueada (ver "Hallazgos de la app nativa"), así que en la prueba no hizo falta recuperar posiciones del registro.

**Puente viejo de Capacitor.** `android.useLegacyBridge: true` en `mobile/capacitor.config.js`, como pide el plugin: con el puente nuevo, las posiciones dejan de llegar a la página a los 5 minutos en segundo plano.

**Cerrar la app.** Si se desliza la app fuera de "Recientes", Android destruye la página y el plugin para el servicio (sin envío nativo propio no tiene a quién darle las posiciones). Al abrirla de nuevo con "Rastreando", la página lo retoma sola y suma una reanudación.

### Diagnóstico del envío (paso 3 de la parte 2b)

Revisado en el código de `@capgo/background-geolocation` 8.6.5 y de `@capacitor/android` 8.6.3, y **confirmado en el Samsung** el 30/11 y el 1/12: con la pantalla bloqueada, `CapacitorHttp` manda la cookie de sesión y el servidor responde 204.

- **El envío propio del plugin (`url` y `headers` en `start`) no sirve para `POST /api/posiciones`:**
  - Manda una posición por pedido, con otro formato (`latitude`, `longitude`, `time`, `source: "native"`…). El servidor lo rechaza con 400 (espera `{"posiciones": [...]}` y no acepta campos de más).
  - No tiene cola ni reintento: lo que falla se pierde. No cumpliría la prueba del modo avión.
  - Para autenticar está pensado para un token en `headers`, no para la cookie de sesión.
- **CapacitorHttp, desde la página, llega sin tocar la autenticación:**
  - Hace el pedido desde Android (`HttpURLConnection`), no desde el WebView, que Android frena en segundo plano.
  - Capacitor registra un manejador de cookies que lee las del WebView (`CookieManager`), así que el pedido lleva `cadetes_sesion` aunque sea `HttpOnly`.
  - No manda `Origin` ni `Sec-Fetch-Site`. `http.CrossOriginProtection` solo rechaza cuando esos encabezados dicen que el pedido viene de otro sitio, así que lo deja pasar.
- **Lo que faltaba saber, en el Samsung:** si la página (el JS) sigue corriendo con la pantalla bloqueada para recibir las posiciones del plugin y llamar a CapacitorHttp. **Sí:** los logs muestran `posición del plugin` y `envío OK` con `visible false`, y el resumen de la prueba bloqueada tiene todas las posiciones como no visibles.
- **Token de dispositivo:** no hace falta. Era la propuesta si el envío no llegaba (`POST /api/dispositivos/token` desde la sesión, guardado como hash, aceptado en `Authorization: Bearer` por `POST /api/posiciones`).

### Plugin usado

`@capgo/background-geolocation` **8.6.5** (primera opción de la tarea). Licencia MPL-2.0, no MIT como decía la tarea: es gratis y se puede usar en una app cerrada; solo obliga a publicar los cambios que se le hagan a los archivos del propio plugin.

Plan B, si no cumple el criterio con la pantalla bloqueada: `@capacitor-community/background-geolocation` con CapacitorHttp, en un commit aparte, anotando acá qué falló con el primero. **No hizo falta:** con el ahorro de energía apagado cumple el criterio. Con el ahorro encendido, los logs muestran que el plugin siguió pidiendo posiciones y Android no las entregó.

### Otras cosas a saber

- **Botón "atrás" de Android:** cierra la app en vez de volver a la página anterior. Para que navegue hacia atrás hace falta el plugin `@capacitor/app`; no se agregó para no salir del alcance. Para volver está el link "← Volver". Salir de la pantalla de rastreo (o cerrar la app) detiene la cola en JS: para medir, salir con el botón de encendido o el de inicio.
- **Mantener pantalla encendida:** usa Screen Wake Lock; si el WebView no lo soporta, la opción no aparece.
- **Build de debug:** firmado con la clave de debug que genera Gradle en cada máquina. Al instalar un APK compilado en otro run puede hacer falta desinstalar el anterior (ver "Cómo instalar el APK").

## Cómo instalar el APK

Antes, una sola vez:

- En la compu (Fedora): `sudo dnf install android-tools` (trae `adb`).
- En el Samsung: activar las opciones de desarrollador (Ajustes → Acerca del teléfono → Información de software → tocar 7 veces "Número de compilación") y, en Ajustes → Opciones de desarrollador, activar "Depuración por USB".
- Conectar el Samsung con un cable de datos, aceptar el aviso "¿Permitir depuración por USB?" en el celular y comprobar que `adb devices -l` lo muestre como `device` (si dice `unauthorized`, falta aceptar el aviso).
- En GitHub, la variable del repo `CADETES_SERVER_URL` con la URL de Railway (`https://…`): Settings → Secrets and variables → Actions → pestaña Variables → New repository variable.

Cada vez:

1. En GitHub, entrá a Actions → el último run de "android-apk" en la rama → abajo, en Artifacts, descargá `cadetes-spike-<hash>` y descomprimilo. Adentro está `cadetes-spike-<hash>.apk`. El artifact dura 7 días. Para uno nuevo: pusheá a una rama `spike/…`, o en el run tocá "Re-run all jobs". El botón "Run workflow" (a mano) aparece en Actions → android-apk recién cuando el workflow está en la rama por defecto, después de mergear.
2. Instalá el APK de una de estas dos formas:
   - Por cable: `adb install -r cadetes-spike-<hash>.apk`. Si falla con `INSTALL_FAILED_UPDATE_INCOMPATIBLE` (APK de otro run, firmado con otra clave de debug), desinstalá la anterior con `adb uninstall ar.lss.cadetes.spike` y volvé a instalar.
   - Sin cable: pasalo al celular, abrilo y permití "instalar apps desconocidas" solo para la app con la que lo abriste (Mis archivos, Chrome).
3. Abrí "Cadetes (prueba)", entrá como cadete y abrí "Rastreo (prueba)". Tiene que decir "Corre en: App nativa (Android)". Esa fila existe desde la parte 2a: si Railway todavía tiene una versión anterior, comprobalo desde `chrome://inspect` (paso 5) escribiendo `Capacitor.isNativePlatform()` en la consola (tiene que dar `true`).
   - Con el APK de la 2b y la 2b ya deployada en Railway, además: "Fuente de ubicación: Plugin nativo (@capgo/background-geolocation)" y "Envío: HTTP nativo (CapacitorHttp)". Si dice "este APK no trae el plugin", el APK instalado es uno viejo. Si no aparecen esas filas, Railway todavía no tiene la 2b (la página sale del servidor: ver "Lo que se ve es lo deployado").
4. Tocá "Empezar" con la app abierta.
   - Con el APK de la 2a: aceptá el permiso de ubicación ("Mientras la app está en uso", con ubicación precisa).
   - Con el APK de la 2b: primero "Mientras la app está en uso" (con ubicación precisa); después la pantalla que explica "Permitir todo el tiempo" → "Ir a Ajustes" → elegí "Permitir todo el tiempo" → volvé con "atrás"; al final, "Permitir" las notificaciones. Tiene que aparecer la notificación fija **"Cadetes: rastreo activo"** y la fila "Permisos" tiene que decir "Ubicación: todo el tiempo · Notificaciones: sí".
   - En el mapa del admin tienen que llegar posiciones (con la 2b, con origen "nativa").
5. Logs, con el cable conectado: `adb logcat -c` para borrar lo viejo y después `adb logcat | grep -i -E "capacitor|geoloc|cadetes"`. Lo que la página escribe con `console` sale con la etiqueta `Capacitor/Console`; las líneas de la 2b empiezan con `cadetes:` (`posición del plugin`, `envío OK`, `envío falló`). Para ver los errores de la página: en Chrome de la compu, `chrome://inspect` muestra el WebView de la app (es un build de debug) y deja abrir DevTools.

## Cómo hacer cada prueba

Las pantallas son **Rastreo (prueba)** (`/rastreo.html`, solo cadetes) y **Mapa (prueba)** (`/mapa.html`, solo admins). Se entra desde los links de la pantalla principal, después de iniciar sesión.

El navegador solo da la ubicación en páginas seguras: HTTPS, o `localhost` en la compu. En la calle se prueba siempre contra la URL de Railway.

### Qué muestra cada pantalla

**Rastreo (prueba)**, en el celular del cadete:

| Dato | Qué es |
| --- | --- |
| Corre en | "App nativa (Android)" dentro de la app "Cadetes (prueba)" o "Navegador" en Chrome o Safari (`Capacitor.isNativePlatform()`) |
| Fuente de ubicación | "Plugin nativo (@capgo/background-geolocation)" en la app con un APK de la 2b; "Navegador (watchPosition)" en el navegador o con un APK de la 2a |
| Envío | "HTTP nativo (CapacitorHttp)" con el plugin; "fetch del navegador" si no |
| Permisos | solo con el plugin: ubicación ("todo el tiempo", "solo con la app en uso" o "no") y notificaciones |
| Estado | Rastreando o Detenido |
| Enviadas | posiciones que el servidor confirmó desde que se tocó "Empezar" |
| Pendientes en cola | capturadas que todavía no llegaron al servidor. Se guardan en el celular (`localStorage`) y se reintentan cada 10 s, aunque se recargue la página. Tope: 2.000 |
| Descartadas | las que no se van a mandar: inválidas (mismas reglas que el servidor), las que pasaron el tope de 2.000 o un lote que el servidor rechazó con 400 (el motivo queda en pantalla y en la consola) |
| Último envío | hora del último lote que el servidor aceptó |
| Registro nativo / recibidas por JS | solo con el plugin: cuántas posiciones guardó el plugin en el registro del celular y cuántas llegaron a la página, desde "Empezar". Si la primera es mayor, la página estuvo dormida (ver "Registro nativo"). Se actualiza cada 15 s con la app a la vista y al volver a ella |
| Última precisión y última posición | lo último que dio el GPS |
| Pasó a segundo plano | cuántas veces la página dejó de estar a la vista (pantalla bloqueada, otra app encima, cambio de pestaña) |
| Reanudaciones | cuántas veces la página se recargó mientras rastreaba y retomó sola (por ejemplo, si el sistema la descartó en segundo plano) |
| Errores de GPS | veces que el GPS no pudo dar la ubicación |

Cada posición se manda con `visible`: si la página estaba a la vista al capturarla (PWA) o al recibirla del plugin (app nativa). "Mantener pantalla encendida" usa Screen Wake Lock y solo aparece si el navegador lo soporta.

Al tocar "Empezar", los contadores vuelven a cero. Las pendientes de antes no se borran: se siguen enviando.

**Mapa (prueba)**, en la compu del admin:

- Un punto por cadete con su nombre y la hora de la última posición, el círculo de precisión y la línea del recorrido de las últimas 2 h.
- Se actualiza solo (stream SSE). Si se corta, arriba aparece "Reconectando…" y al volver se piden de nuevo las últimas posiciones y los recorridos, así no se pierde nada. Railway corta el stream cada 15 minutos: es normal que el aviso aparezca unos segundos.
- Al tocar un cadete en la lista (o su punto), el panel muestra la última posición, la demora (`recibida_en − capturada_en`), la precisión, el origen y si estaba visible. Abajo está el formulario **Resumen de una prueba**: con desde y hasta (hora de la compu, con segundos) muestra el resumen de `/api/posiciones/resumen` y un link al JSON crudo.

### Antes de mergear, en la compu

1. Levantá el servidor local. Abrí dos ventanas de Chrome (una de ellas de incógnito, para tener dos sesiones): una como cadete en "Rastreo (prueba)" y otra como admin en "Mapa (prueba)".
2. En la ventana del cadete: DevTools → menú de tres puntos → More tools → Sensors → Location. Elegí una ciudad o cargá coordenadas a mano y tocá "Empezar". Aceptá el permiso de ubicación.
3. Cambiá las coordenadas varias veces. El punto tiene que moverse en el mapa del admin (a lo sumo 10 s después, que es cada cuánto se envía) y dejar la línea del recorrido.
4. Apagá el servidor, cambiá las coordenadas un par de veces y volvé a prenderlo. "Pendientes en cola" sube mientras está apagado y vuelve a 0 solo. En el mapa, los puntos llegan con su hora original (la demora de esas posiciones es de varios segundos).

Lo mismo, automático, con `scripts/verificar-gps.mjs` (ver abajo).

### Después de mergear, con los celulares

1. Esperá el deploy en Railway.
2. En la compu, entrá como admin y abrí "Mapa (prueba)". Dejalo abierto toda la sesión de pruebas: a los 15 minutos Railway corta el stream y el mapa se tiene que reconectar solo en unos segundos, sin recargar y sin perder posiciones.
3. En el iPhone (la PWA agregada desde Safari) y en el Samsung, entrá como cadete, abrí "Rastreo (prueba)" y tocá "Empezar". Aceptá el permiso de ubicación. Si se negó, la pantalla explica cómo habilitarlo.
4. Para cada fila de la tabla:
   1. Anotá la hora de inicio (la que muestra el celular, con segundos) y la batería.
   2. Tocá "Empezar" (pone los contadores en cero) y hacé la prueba durante el tiempo de la fila:
      - **App abierta:** la pantalla de rastreo a la vista todo el tiempo. Sirve de referencia. Podés activar "Mantener pantalla encendida".
      - **Pantalla bloqueada:** tocá "Empezar" y bloqueá el celular.
      - **WhatsApp encima:** tocá "Empezar" y abrí WhatsApp (o cualquier otra app) sin cerrar la PWA.
      - **Ahorro de batería (Samsung):** activá el ahorro de batería antes de empezar y bloqueá la pantalla.
      - **Modo avión 5 min en medio:** con la app abierta, a mitad de la prueba poné modo avión 5 minutos y sacalo. Las posiciones de esos minutos tienen que aparecer después, con demora alta; si no aparecen, el GPS no dio posiciones sin red.
      - **1 h rastreando:** la app abierta (o como se vaya a usar de verdad) durante una hora, para medir la batería.
   3. Al terminar, volvé a la app, mirá "Pendientes en cola" y esperá a que llegue a 0. Anotá la hora de fin, la batería y los contadores de "Pasó a segundo plano" y "Reanudaciones".
   4. En el mapa, elegí el cadete, cargá desde y hasta, y tocá "Ver resumen". Pasá los números a la tabla.
5. Los huecos de más de 60 s, las posiciones con `visible = false` (columna "No visibles") o la falta de posiciones con la app en segundo plano son lo que responde la pregunta. Si en segundo plano no llega nada, el resumen va a mostrar un hueco del largo de la prueba y 0 no visibles.

### Con la app nativa (parte 2b), en el Samsung

Después de mergear la 2b y esperar el deploy, con el APK de la 2b instalado (ver "Cómo instalar el APK") y el mapa del admin abierto en la compu:

1. Antes de cada fila: ahorro de batería desactivado (salvo en sus dos filas), la app abierta en "Rastreo (prueba)" y, si se puede, el cable conectado con `adb logcat | grep -i -E "capacitor|geoloc|cadetes"` corriendo.
2. Anotá en "Ventanas de la app nativa" la hora de inicio (con segundos) y la batería, y tocá "Empezar" (pone los contadores en cero y vacía el registro nativo). Tiene que estar la notificación fija.
3. Hacé la prueba durante el tiempo de la fila:
   - **App abierta, 10 min:** la pantalla de rastreo a la vista (podés activar "Mantener pantalla encendida").
   - **Pantalla bloqueada, 20 min:** "Empezar" y bloqueá el celular.
   - **WhatsApp encima, 10 min:** "Empezar" y abrí WhatsApp sin cerrar la app.
   - **Ahorro de batería, 20 min, sin excepción:** activá el ahorro de batería, sacá la app de "Aplicaciones que nunca se suspenden" si estaba, "Empezar" y bloqueá.
   - **Ahorro de batería, 20 min, con excepción:** Ajustes → Batería → Límites de uso en segundo plano → "Aplicaciones que nunca se suspenden" → agregá "Cadetes (prueba)". Ahorro activado, "Empezar" y bloqueá.
   - **Modo avión 5 min en medio:** "Empezar", bloqueá, y a mitad de la prueba poné modo avión 5 minutos y sacalo. Las posiciones de esos minutos tienen que aparecer después con su hora original (demora alta, sin hueco).
   - **1 h rastreando:** como se usaría de verdad (bloqueada, en el bolsillo), para medir la batería.
4. Al terminar, desbloqueá, volvé a la app y esperá "Pendientes en cola: 0". Anotá la hora de fin, la batería, "Registro nativo / recibidas por JS", "Pasó a segundo plano" y "Reanudaciones". Tocá "Detener" (se va la notificación) antes de la fila siguiente.
5. En el mapa, elegí el cadete, cargá desde = inicio y hasta = fin **de esa fila** y tocá "Ver resumen". Pasá los números a la fila "nativa" de "Resultados".
6. Lo que responde la pregunta: huecos de más de 60 s (criterio: ninguno con la pantalla bloqueada 20 min, al menos con la excepción), las no visibles (posiciones que llegaron en segundo plano) y si el registro nativo tiene más que las recibidas por JS.

### Verificación automática con Chrome headless

`scripts/verificar-gps.mjs` hace los pasos de "Antes de mergear" solo, con Chrome sin ventana: comprueba que la pantalla diga "Corre en: Navegador", simula la ubicación, comprueba que el mapa sigue al cadete, corta la red del cadete y mira que la cola se vacíe al volver con las horas originales, recarga la página del cadete mientras rastrea, compara el resumen del panel con la API y revisa que nada se pida a un CDN. No instala nada: usa Node 22 y el Chrome de la compu.

```sh
VERIF_URL=http://localhost:8080 ADMIN_PASS=… CADETE_USER=… CADETE_PASS=… node scripts/verificar-gps.mjs
```

- `--servidor-apagado`: en vez de cortar la red del cadete, pide apagar y prender el servidor de verdad (espera un Enter en cada paso). Además comprueba que el mapa muestre "Reconectando…".
- `--ver`: abre Chrome con ventana, para mirar lo que hace.
- `CHROME=…` si el ejecutable no se llama `google-chrome`.

Deja posiciones del cadete en la base: usalo contra la base local, no contra Railway.

## API de posiciones

Todas las rutas piden sesión (cookie `cadetes_sesion`). Sin sesión responden **401**; con el rol equivocado, **403**. Los errores vienen como `{"error": "mensaje"}`, en castellano y listos para mostrar.

Las fechas van en RFC 3339. En la URL, el `+` de una zona horaria va como `%2B` (o usar `Z` o `-03:00`).

| Ruta | Quién | Para qué |
| --- | --- | --- |
| `POST /api/posiciones` | cadete | Enviar un lote de posiciones |
| `GET /api/posiciones/stream` | admin | Recibir en vivo cada lote guardado (Server-Sent Events) |
| `GET /api/posiciones/ultimas` | admin | Última posición de cada cadete (estado inicial del mapa) |
| `GET /api/posiciones/recorrido?cadete=ID&desde=FECHA` | admin | Recorrido de un cadete desde una hora |
| `GET /api/posiciones/resumen?cadete=ID&desde=FECHA&hasta=FECHA` | admin | Números de una prueba (la tabla de arriba) |

### `POST /api/posiciones` (cadete)

```http
POST /api/posiciones
Content-Type: application/json

{
  "posiciones": [
    {
      "lat": -35.5772,
      "lng": -58.0094,
      "precision_m": 8.5,
      "velocidad_ms": 3.2,
      "rumbo_grados": 90,
      "capturada_en": "2026-11-25T17:30:05.123Z",
      "origen": "pwa",
      "visible": false
    }
  ]
}
```

Respuesta: **204** sin cuerpo.

| Campo | Obligatorio | Regla |
| --- | --- | --- |
| `lat` | sí | entre -90 y 90 |
| `lng` | sí | entre -180 y 180 |
| `precision_m` | sí | ≥ 0 (la precisión que informa el celular, en metros) |
| `velocidad_ms` | no | ≥ 0, en m/s |
| `rumbo_grados` | no | de 0 a 360, sin incluir 360 |
| `capturada_en` | sí | hora del celular. No más de 1 minuto en el futuro ni más de 24 h en el pasado. **Con milisegundos** (ver notas) |
| `origen` | sí | `"pwa"` o `"nativa"` |
| `visible` | no | si la página estaba a la vista: al capturar (PWA) o al recibir la posición del plugin (`"nativa"`) |

- Entre 1 y 100 posiciones por lote. Si una sola es inválida, **se rechaza el lote entero** con **400** y un mensaje que dice cuál, por ejemplo `{"error": "posición 3: la latitud tiene que estar entre -90 y 90"}`.
- El cadete sale de la sesión. Un campo que no está en la tabla de arriba (por ejemplo `cadete_id`) da **400** `JSON inválido: campo desconocido "cadete_id"`.
- **Límite**: hasta 10 envíos seguidos por cadete y después 1 cada 2 s (unos 30 por minuto). Si se pasa, responde **429** con `Retry-After` en segundos. El cliente tiene que conservar las posiciones y reintentarlas después, no descartarlas.
- Una posición repetida (mismo cadete y la misma `capturada_en`) se ignora sin error. Así, reintentar un lote que el servidor ya había guardado no duplica nada.

### `GET /api/posiciones/stream` (admin)

Server-Sent Events (`text/event-stream`). Al conectarse llega:

```text
retry: 3000
: conectado

```

Por cada lote guardado llega un evento `posiciones` con las posiciones nuevas (no las repetidas):

```text
event: posiciones
data: [{"id":17,"cadete_id":2,"cadete_nombre":"Juan","lat":-35.59,"lng":-58.02,"precision_m":5,"velocidad_ms":null,"rumbo_grados":null,"capturada_en":"2026-11-25T16:41:02.123-03:00","recibida_en":"2026-11-25T16:41:02.186-03:00","origen":"nativa","visible":null}]

```

Cada 15 s llega `: ping` para que ningún proxy corte la conexión por inactividad. Un `EventSource` del navegador ignora los comentarios y se reconecta solo a los 3 s si se corta. Los eventos no tienen `id` y no se repiten al reconectar: el mapa tiene que volver a pedir `ultimas` (y `recorrido` si lo muestra).

Si un admin no lee lo bastante rápido (más de 64 eventos pendientes), **se le descartan eventos** a él solo. Insertar nunca espera al stream. Lo descartado queda en el log del servidor al desconectarse.

### `GET /api/posiciones/ultimas` (admin)

```json
[
  {"id":6,"cadete_id":2,"cadete_nombre":"Juan","lat":-35.58,"lng":-58.013,"precision_m":18,"velocidad_ms":null,"rumbo_grados":null,"capturada_en":"2026-11-25T16:37:05-03:00","recibida_en":"2026-11-25T16:39:55.271-03:00","origen":"pwa","visible":true}
]
```

Una por cadete que haya mandado alguna vez, la de `capturada_en` más nueva. Si no hay ninguna, devuelve `[]`.

### `GET /api/posiciones/recorrido?cadete=2&desde=2026-11-25T14:00:00-03:00` (admin)

Devuelve un arreglo de posiciones con el mismo formato (sin `cadete_nombre`), ordenadas de la más vieja a la más nueva por `capturada_en`.

**Tope: 10.000 posiciones, contadas desde la más vieja.** Si hay más, faltan las más nuevas: hay que volver a pedir con un `desde` posterior a la última recibida. A 1 posición por segundo alcanza para casi 3 h.

### `GET /api/posiciones/resumen?cadete=2&desde=…&hasta=…` (admin)

Rango `[desde, hasta)` sobre `capturada_en`. `hasta` es opcional (si falta, es ahora). El rango puede ser de hasta 7 días.

```json
{
  "cadete_id": 2,
  "desde": "2026-11-25T19:30:00Z",
  "hasta": "2026-11-25T19:45:00Z",
  "posiciones": 6,
  "primera": "2026-11-25T16:34:54-03:00",
  "ultima": "2026-11-25T16:37:04-03:00",
  "intervalo_medio_s": 26,
  "huecos_60s": {"cantidad": 1, "mayor_s": 90},
  "demora_media_s": 235.59,
  "demora_max_s": 300.75,
  "precision_media_m": 13,
  "no_visibles": 1
}
```

| Campo | Qué es |
| --- | --- |
| `posiciones` | cantidad en el rango |
| `intervalo_medio_s` | promedio entre posiciones consecutivas (`null` con menos de 2) |
| `huecos_60s` | intervalos de más de 60 s: cuántos y el mayor (`mayor_s` es `null` si no hay) |
| `demora_media_s`, `demora_max_s` | `recibida_en - capturada_en`: cuánto tardó en llegar al servidor |
| `precision_media_m` | promedio de `precision_m` |
| `no_visibles` | cuántas tienen `visible = false` |

Sin posiciones en el rango, los promedios salen `null`. Los tiempos van en segundos, redondeados a milisegundos.

### Notas

- **`capturada_en` con milisegundos.** El índice único es por cadete y `capturada_en`. Si el cliente manda la hora sin milisegundos (o redondeada al segundo), dos posiciones del mismo segundo se toman como repetidas y se guarda una sola. Usar `new Date(position.timestamp).toISOString()`, que siempre incluye milisegundos.
- **Demora y reloj del celular.** `capturada_en` es la hora del celular y `recibida_en` la del servidor. Si el reloj del celular está adelantado, la demora puede salir negativa o más chica que la real. Con la hora automática del celular la diferencia suele ser de menos de un segundo.
- **Una sola instancia.** El stream se difunde en memoria: solo ve los lotes que entran por la misma instancia del servidor. Hoy Railway corre una sola.
- Sin limpieza de posiciones viejas (fuera de esta prueba).

## Cómo correr los tests contra Postgres

Los tests de la base (`internal/positions/integration_test.go`) corren solo si existe `TEST_DATABASE_URL`. Si no, se saltean y `go test ./...` igual pasa. Cada corrida crea un esquema descartable, aplica las migraciones y lo borra al terminar.

Se corren con el script, que usa Podman y un contenedor aparte del de desarrollo (`cadetes-test-db`, puerto 5433):

```sh
scripts/test-integracion.sh
```

El script hace esto:

1. Levanta el contenedor.
2. Espera a que Postgres acepte conexiones por TCP (`pg_isready -h 127.0.0.1`), hasta 60 s. Si los tests arrancan antes, fallan con `unexpected EOF`, porque la imagen tarda unos segundos en inicializarse.
3. Corre `go test -race -count=1 ./...` con `TEST_DATABASE_URL`.
4. Para el contenedor al terminar, aunque los tests fallen. Sale con el mismo código que `go test`.

Los argumentos extra pasan a `go test`, por ejemplo: `scripts/test-integracion.sh -run Integration -v`.
