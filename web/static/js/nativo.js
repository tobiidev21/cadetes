// Plugins nativos desde la página, dentro de la app de Android "Cadetes (prueba)".
//
// La app abre la PWA desde el servidor (opción A) y el frontend de la prueba no
// tiene bundler: la página no puede importar @capacitor/core ni el paquete
// @capgo/background-geolocation. Por eso llama a los plugins con
// Capacitor.nativeCallback y Capacitor.nativePromise, que el puente de
// Capacitor agrega a window.Capacitor y que registerPlugin de @capacitor/core
// usa por dentro. Son funciones internas de Capacitor: en el MVP, con Vite, se
// usa @capacitor/core y el paquete del plugin.
//
// Fuera de la app (Chrome, Safari) no hace nada: hayPluginDeUbicacion() da false.

// RASTREO_NATIVO es la configuración del plugin, en un solo lugar. Cambiarla no
// necesita un APK nuevo: la página sale del servidor.
export const RASTREO_NATIVO = {
  // Cada cuánto pide una posición al GPS. Android exige que se cumplan el
  // tiempo y la distancia a la vez (no uno u otro): con distanceFilter > 0, un
  // cadete parado no manda nada y el mapa muestra huecos. Por eso distancia 0:
  // una posición cada 10 s, también parado.
  minIntervalMs: 10_000,
  distanceFilter: 0,
  // Notificación fija del servicio en primer plano (obligatoria en Android).
  tituloNotificacion: 'Cadetes: rastreo activo',
  textoNotificacion: 'La cadetería ve tu ubicación hasta que toques "Detener".',
  // Registro nativo: el plugin guarda cada posición en un archivo del celular,
  // aunque la página esté dormida. En la prueba solo se cuenta, para comparar
  // con las que llegaron a la página.
  registroNativo: true,
};

const PLUGIN = 'BackgroundGeolocation';
const LIMITE_REGISTRO = 10_000; // tope de getLocationLog por llamada

function cap() {
  return window.Capacitor;
}

// esAppNativa dice si la página corre dentro de la app de Android.
export function esAppNativa() {
  const c = cap();
  return Boolean(c && typeof c.isNativePlatform === 'function' && c.isNativePlatform());
}

// hayPluginDeUbicacion dice si el APK trae el plugin. Un APK de la parte 2a no
// lo trae: ahí se sigue usando watchPosition. PluginHeaders es la lista de
// plugins nativos que Capacitor le pasa a la página.
export function hayPluginDeUbicacion() {
  const c = cap();
  return (
    esAppNativa() &&
    typeof c.nativeCallback === 'function' &&
    typeof c.nativePromise === 'function' &&
    Array.isArray(c.PluginHeaders) &&
    c.PluginHeaders.some((h) => h.name === PLUGIN)
  );
}

function llamar(plugin, metodo, opciones = {}) {
  return cap().nativePromise(plugin, metodo, opciones);
}

// --- Permisos ---
//
// Cada uno vale 'granted', 'denied', 'prompt' o 'prompt-with-rationale':
// - location: ubicación precisa con la app en uso.
// - backgroundLocation: "Permitir todo el tiempo" (Android 10+).
// - notification: notificaciones (Android 13+; antes siempre 'granted').

export function leerPermisos() {
  return llamar(PLUGIN, 'checkPermissions');
}

// pedirPermisos pide los de la lista que falten y devuelve cómo quedaron.
// 'location' muestra el diálogo de Android ("Mientras la app está en uso").
// 'backgroundLocation' abre Ajustes en Android 11+: el diálogo no ofrece
// "Permitir todo el tiempo". Resuelve al volver a la app.
export function pedirPermisos(permisos) {
  return llamar(PLUGIN, 'requestPermissions', { permissions: permisos });
}

// abrirAjustesDeLaApp abre Ajustes → Aplicaciones → Cadetes (prueba), para
// cuando Android ya no muestra el pedido de permiso.
export function abrirAjustesDeLaApp() {
  return llamar(PLUGIN, 'openSettings');
}

// --- Rastreo ---

// empezar arranca el servicio en primer plano (con la notificación fija) y
// llama a alRecibir con cada posición: { latitude, longitude, accuracy, speed,
// bearing, time, … }. Los errores llegan a alFallar con error.code, por
// ejemplo 'NOT_AUTHORIZED' (sin permiso o con la ubicación del teléfono
// apagada) o 'ALREADY_STARTED'. Los permisos se piden antes, con pedirPermisos.
export function empezar(alRecibir, alFallar) {
  cap().nativeCallback(
    PLUGIN,
    'start',
    {
      backgroundTitle: RASTREO_NATIVO.tituloNotificacion,
      backgroundMessage: RASTREO_NATIVO.textoNotificacion,
      requestPermissions: false,
      stale: false,
      minIntervalMs: RASTREO_NATIVO.minIntervalMs,
      distanceFilter: RASTREO_NATIVO.distanceFilter,
      locationLog: RASTREO_NATIVO.registroNativo,
    },
    (posicion, error) => {
      if (error) alFallar(error);
      else if (posicion) alRecibir(posicion);
    },
  );
}

// detener para el servicio y saca la notificación. Si la página se recargó
// mientras rastreaba, el servicio sigue andando con la página vieja: hay que
// detenerlo antes de volver a empezar.
export function detener() {
  return llamar(PLUGIN, 'stop');
}

// --- Registro nativo ---

// contarRegistro cuenta las posiciones del registro nativo con id mayor a
// despuesDe. Devuelve cuántas hay y el id de la última, para seguir desde ahí.
export async function contarRegistro(despuesDe = 0) {
  let cuenta = 0;
  let ultimoId = despuesDe;
  for (;;) {
    const { entries = [] } = await llamar(PLUGIN, 'getLocationLog', { afterId: ultimoId, limit: LIMITE_REGISTRO });
    if (entries.length === 0) break;
    cuenta += entries.length;
    ultimoId = entries[entries.length - 1].id;
    if (entries.length < LIMITE_REGISTRO) break;
  }
  return { cuenta, ultimoId };
}

// borrarRegistro vacía el registro nativo (al tocar "Empezar").
export function borrarRegistro() {
  return llamar(PLUGIN, 'clearLocationLog');
}

// --- Envío con HTTP nativo (CapacitorHttp) ---

// enviarConHttpNativo manda cuerpo como JSON con CapacitorHttp, que hace el
// pedido desde Android y no desde el WebView: Android no lo frena con la app en
// segundo plano. Lleva las cookies del WebView (también la de sesión, que es
// HttpOnly) y no manda Origin ni Sec-Fetch-Site, así que pasa
// http.CrossOriginProtection. Devuelve un objeto con la misma forma que la
// respuesta de fetch que usa la cola (ok, status, headers.get, json).
export async function enviarConHttpNativo(url, cuerpo, timeoutMs) {
  let r;
  try {
    r = await llamar('CapacitorHttp', 'request', {
      url: new URL(url, window.location.href).href,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      data: cuerpo,
      connectTimeout: timeoutMs,
      readTimeout: timeoutMs,
    });
  } catch (err) {
    // Sin red: UnknownHostException, ConnectException, SocketTimeoutException…
    const e = new Error(err?.message || 'falló el pedido nativo');
    e.name = /timeout/i.test(`${err?.code} ${err?.message}`) ? 'TimeoutError' : 'NetworkError';
    throw e;
  }
  const cabeceras = r.headers || {};
  return {
    ok: r.status >= 200 && r.status < 300,
    status: r.status,
    headers: {
      get(nombre) {
        const clave = Object.keys(cabeceras).find((k) => k.toLowerCase() === nombre.toLowerCase());
        return clave === undefined ? null : cabeceras[clave];
      },
    },
    async json() {
      return typeof r.data === 'string' ? JSON.parse(r.data) : r.data;
    },
  };
}
