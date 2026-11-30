# Prueba técnica de GPS

Objetivo: saber si el admin ve al cadete en el mapa con el celular bloqueado o con otra app encima, con la PWA y con Capacitor en Android.

Cómo medir: anotar hora de inicio y fin de cada prueba y consultar el resumen en el mapa del admin.

## Resultados de la PWA

Pruebas hechas por Tobías el 30/11/2026.

- **iPhone:** iPhone 13, PWA agregada a la pantalla de inicio desde Safari (motor WebKit). Cadete 2.
- **Samsung:** Samsung Galaxy A22+, Chrome. Cadete 3. **Tuvo el ahorro de batería activado durante todas las pruebas.**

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

`no_visibles` dio 0 en todas las pruebas: el navegador no entrega posiciones con la página oculta. No es que las capture y las marque como no visibles.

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

La API devuelve las horas en UTC (terminan en `Z`). Argentina es UTC−3: 16:06:36Z son las 13:06:36 en Argentina. Para pedir un resumen con hora local, se escribe la zona en la fecha, por ejemplo `desde=2026-11-30T13:06:00-03:00` (en la URL, si la zona fuera con `+`, va como `%2B`).

## Hallazgos de la PWA

- **Frecuencia:** con la app abierta, los navegadores entregan alrededor de una posición por segundo (intervalo medio de 1,019 s en el iPhone). Es demasiado para el producto: 3.600 posiciones por hora por cadete. Para el MVP, filtrar en la cola y guardar una posición solo si pasaron 10 s desde la última o si el cadete se movió más de 20 m. En la parte 2b, el plugin nativo se configura con 10 s o 10 m.
- **iPhone y Android entregan a distinto ritmo:** el Samsung (Chrome) mandó más posiciones que el iPhone (WebKit). Parte se explica porque el Samsung empezó 15 minutos antes. Falta confirmarlo con los dos quietos 5 minutos.
- **En iPhone todos los navegadores usan WebKit**, así que el resultado es el mismo con Safari o con Chrome.
- **Demora:** la media de 4 a 5 s es la esperable con envío por lotes cada 10 s.

## Conclusiones

**PWA (partes 1a y 1b):** la PWA no rastrea en segundo plano ni con la pantalla bloqueada, ni en iPhone ni en Samsung: el navegador deja de entregar posiciones. Con la app abierta rastrea bien (precisión media de 2 a 4 m, alrededor de una posición por segundo, demora media de unos 5 s). Para rastrear con el celular en el bolsillo hace falta una app nativa: se prueba con Capacitor en Android (partes 2a y 2b). En iPhone, sin app nativa, el rastreo queda limitado a la app abierta y a los momentos clave del pedido.

**Capacitor en Android (partes 2a y 2b):** pendiente. La 2a deja la app instalable (ver "App de Android"); el rastreo en segundo plano se prueba en la 2b.

## App de Android

Parte 2a. La app "Cadetes (prueba)" (`ar.lss.cadetes.spike`) es la PWA de siempre dentro de una app de Android hecha con Capacitor. Está en `mobile/` y el APK se compila en GitHub Actions (`.github/workflows/android-apk.yml`). Todavía no rastrea en segundo plano: con la app abierta rastrea igual que en el navegador, con `origen: "pwa"`. El segundo plano es la parte 2b.

### Resultados de la parte 2a en el Samsung

Pruebas hechas por Tobías el 30/11/2026 en el Samsung Galaxy A22+.

- **Instalación e inicio de sesión:** la app se instala con el APK del workflow y se inicia sesión como cadete sin problemas.
- **App abierta:** rastrea y las posiciones llegan al mapa del admin.
- **Celular bloqueado:** el rastreo se corta igual que en la PWA. Era lo esperado: en la 2a la ubicación todavía sale del WebView (`watchPosition`), que deja de entregar posiciones cuando la app no está a la vista.
- **Notificaciones dentro de la app:** la pantalla principal no mostró ningún aviso claro sobre las notificaciones. **Pendiente de confirmar** qué muestra exactamente (ver "Web Push dentro de la app").

### Opción elegida: A (la app abre la URL del servidor)

La app no empaqueta el frontend: abre la PWA desde la URL de Railway (`server.url` en `mobile/capacitor.config.js`). La URL sale de la variable `CADETES_SERVER_URL` cuando se corre `npx cap sync android`; en GitHub Actions es una variable del repo. Si falta o no empieza con `https://`, `cap sync` falla con un mensaje que lo explica.

Por qué A y no B (empaquetar el frontend y llamar a la API):

- El frontend no tiene build: son archivos estáticos que sirve el servidor Go. Con A no hay nada que compilar ni copiar.
- El origen es el mismo que en el navegador, así que la cookie de sesión (`HttpOnly; Secure; SameSite=Lax`) y `http.CrossOriginProtection` funcionan sin tocar el backend. Con B la app tendría otro origen (`https://localhost`), y habría que resolver CORS y cookies entre sitios.
- Capacitor lo presenta como opción de desarrollo. Para la prueba alcanza; para producción habría que volver a evaluarlo.

Cómo funciona por dentro (revisado en el código de `@capacitor/android` 8.6.3):

- **Ubicación:** cuando la página llama a `navigator.geolocation.watchPosition`, el WebView de Capacitor pide el permiso de Android (ubicación aproximada y precisa) y se lo pasa a la página. Solo hace falta declarar `ACCESS_COARSE_LOCATION` y `ACCESS_FINE_LOCATION` en `AndroidManifest.xml`. No hay plugin de ubicación.
- **Sesión:** Capacitor pide cada página HTML por su cuenta (para agregarle su código) y en ese pedido manda las cookies del WebView. Los `fetch` a la API salen directo del WebView. La app tiene sus propias cookies: la primera vez hay que iniciar sesión aunque ya esté abierta en Chrome.
- **"Corre en":** Capacitor agrega `window.Capacitor` a las páginas que abre, también desde `server.url`. `rastreo.js` usa `window.Capacitor?.isNativePlatform()` sin importar `@capacitor/core`.
- **Lo que se ve es lo deployado:** la app muestra la PWA que está en Railway (la rama por defecto). Un cambio en la PWA llega a la app con el deploy, sin recompilar el APK; un cambio en `mobile/` (config, manifest, íconos) sí necesita un APK nuevo.
- **Sin conexión al abrir:** se ve una página local (`mobile/www/sin-conexion.html`, `server.errorPath`) con un botón para reintentar. No se llama `index.html` porque Capacitor la sirve en el mismo host que la PWA y taparía el `/index.html` del servidor.

### Versiones

| Pieza | Versión | Por qué |
| --- | --- | --- |
| Capacitor (`@capacitor/core`, `cli`, `android`) | 8.6.3, fija | La tarea pide la 8. La 9.0.0 salió el 30/11/2026, el mismo día de esta parte. |
| Node | 22 | Capacitor 8 pide `>=22`. |
| JDK | 21 (Temurin) | Capacitor 8 compila con Java 21. |
| Gradle | 8.14.3 (wrapper) | La que trae la plantilla de Capacitor 8. |
| Android Gradle Plugin | 8.13.0 | Ídem. |
| SDK de Android | compileSdk y targetSdk 36, minSdk 24 (Android 7) | Ídem. |

### Web Push dentro de la app

El WebView de Android no tiene `PushManager` ni `Notification`, así que dentro de la app el Web Push no está disponible. La pantalla principal del cadete debería mostrar "Este navegador no soporta notificaciones push." en vez del botón "Activá las notificaciones". En la prueba del 30/11 no se vio ningún aviso claro: **pendiente de confirmar en el Samsung** qué texto aparece en esa sección (o si no aparece ninguno).

**Hallazgo para decidir el alcance del MVP:** si el cadete usa la app nativa, el push también tiene que ser nativo: Firebase Cloud Messaging con `@capacitor/push-notifications`, que requiere un proyecto de Firebase (y que el backend mande por FCM además de, o en vez de, Web Push). No se implementa en la prueba.

### Otras cosas a saber

- **Botón "atrás" de Android:** cierra la app en vez de volver a la página anterior. Para que navegue hacia atrás hace falta el plugin `@capacitor/app`; no se agregó para no salir del alcance. Para volver está el link "← Volver".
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
4. Tocá "Empezar" con la app abierta y aceptá el permiso de ubicación ("Mientras la app está en uso", con ubicación precisa). En el mapa del admin tienen que llegar posiciones.
5. Logs, con el cable conectado: `adb logcat | grep -i -E "capacitor|cadetes"`. Para ver los errores de la página: en Chrome de la compu, `chrome://inspect` muestra el WebView de la app (es un build de debug) y deja abrir DevTools.

## Cómo hacer cada prueba

Las pantallas son **Rastreo (prueba)** (`/rastreo.html`, solo cadetes) y **Mapa (prueba)** (`/mapa.html`, solo admins). Se entra desde los links de la pantalla principal, después de iniciar sesión.

El navegador solo da la ubicación en páginas seguras: HTTPS, o `localhost` en la compu. En la calle se prueba siempre contra la URL de Railway.

### Qué muestra cada pantalla

**Rastreo (prueba)**, en el celular del cadete:

| Dato | Qué es |
| --- | --- |
| Corre en | "App nativa (Android)" dentro de la app "Cadetes (prueba)" o "Navegador" en Chrome o Safari (`Capacitor.isNativePlatform()`) |
| Estado | Rastreando o Detenido |
| Enviadas | posiciones que el servidor confirmó desde que se tocó "Empezar" |
| Pendientes en cola | capturadas que todavía no llegaron al servidor. Se guardan en el celular (`localStorage`) y se reintentan cada 10 s, aunque se recargue la página. Tope: 2.000 |
| Descartadas | las que no se van a mandar: inválidas (mismas reglas que el servidor), las que pasaron el tope de 2.000 o un lote que el servidor rechazó con 400 (el motivo queda en pantalla y en la consola) |
| Última precisión y última posición | lo último que dio el GPS |
| Pasó a segundo plano | cuántas veces la página dejó de estar a la vista (pantalla bloqueada, otra app encima, cambio de pestaña) |
| Reanudaciones | cuántas veces la página se recargó mientras rastreaba y retomó sola (por ejemplo, si el sistema la descartó en segundo plano) |
| Errores de GPS | veces que el GPS no pudo dar la ubicación |

Cada posición se manda con `visible` (si la página estaba a la vista al capturarla). "Mantener pantalla encendida" usa Screen Wake Lock y solo aparece si el navegador lo soporta.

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
| `visible` | no | si la página estaba a la vista al capturar. Solo aplica a la PWA |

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
