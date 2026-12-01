// Pantalla "Rastreo (prueba)" del cadete. Obtiene la ubicación por uno de dos
// caminos y la pasa a la cola (cola-posiciones.js), que es la que envía:
//
// - En la app de Android con el plugin (parte 2b): @capgo/background-geolocation
//   desde un servicio en primer plano, con origen "nativa", y envío con
//   CapacitorHttp. Ver nativo.js.
// - En el navegador (o en un APK sin el plugin): navigator.geolocation
//   (watchPosition), con origen "pwa", y envío con fetch.
//
// Mide además cuándo la página deja de estar a la vista.

import { crearCola } from './cola-posiciones.js';
import * as nativo from './nativo.js';
import { requerirSesion, hora, hace } from './sesion.js';

const $ = (id) => document.getElementById(id);

function leerEstado(clave) {
  try {
    return JSON.parse(localStorage.getItem(clave)) || {};
  } catch {
    return {};
  }
}

function guardarEstado(clave, estado) {
  try {
    localStorage.setItem(clave, JSON.stringify(estado));
  } catch {
    // sin almacenamiento: el estado vive solo mientras la página esté abierta
  }
}

// numeroOpcional pasa NaN, null o negativos a null: el GPS los da así cuando
// no sabe la velocidad (o el rumbo, si el celular está quieto).
function numeroOpcional(v) {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : null;
}

function rumbo(v) {
  const r = numeroOpcional(v);
  return r === null ? null : r % 360;
}

// plataforma dice si la página corre dentro de la app de Android (Capacitor
// agrega window.Capacitor a las páginas que abre, también desde server.url) o
// en el navegador.
function plataforma() {
  if (!nativo.esAppNativa()) return 'Navegador';
  const cap = window.Capacitor;
  const nombre = typeof cap.getPlatform === 'function' ? cap.getPlatform() : '';
  return nombre === 'android' ? 'App nativa (Android)' : `App nativa (${nombre || 'desconocida'})`;
}

const textoPermiso = {
  granted: 'sí',
  denied: 'no',
  prompt: 'sin preguntar',
  'prompt-with-rationale': 'sin preguntar',
};

function describirPermisos(p) {
  let ubicacion = 'no';
  if (p.location === 'granted') {
    ubicacion = p.backgroundLocation === 'granted' ? 'todo el tiempo' : 'solo con la app en uso';
  }
  return `Ubicación: ${ubicacion} · Notificaciones: ${textoPermiso[p.notification] || p.notification}`;
}

async function main() {
  const usuario = await requerirSesion('cadete', $('acceso'));
  if (!usuario) return;
  $('pantalla').hidden = false;

  // usaPlugin: true en la app de Android con un APK de la parte 2b o posterior.
  const usaPlugin = nativo.hayPluginDeUbicacion();
  $('plataforma').textContent = plataforma();
  if (usaPlugin) {
    $('fuente').textContent = 'Plugin nativo (@capgo/background-geolocation)';
    $('envio').textContent = 'HTTP nativo (CapacitorHttp)';
  } else {
    $('fuente').textContent = nativo.esAppNativa()
      ? 'Navegador (watchPosition): este APK no trae el plugin, instalá el de la parte 2b'
      : 'Navegador (watchPosition)';
    $('envio').textContent = 'fetch del navegador';
  }
  for (const id of ['permisos-dt', 'permisos', 'registro-dt', 'registro', 'ajustes-app']) $(id).hidden = !usaPlugin;

  const claveEstado = `cadetes.rastreo.estado.v1.${usuario.id}`;
  // rastreando sobrevive a una recarga: si la página se recarga mientras
  // rastreaba (p. ej. el sistema la descartó en segundo plano), se retoma sola.
  const estado = {
    rastreando: false, segundoPlano: 0, reanudaciones: 0, erroresGps: 0, ultima: null,
    // Solo con el plugin: posiciones que llegaron a la página y cuántas guardó
    // el registro nativo desde "Empezar" (ultimoId es por dónde se va leyendo).
    recibidasJs: 0, registro: { cuenta: 0, ultimoId: 0 },
    ...leerEstado(claveEstado),
  };
  const guardar = () => guardarEstado(claveEstado, estado);

  let watchId = null;
  let ultimoTimestamp = null;
  let wakeLock = null;
  let ultimoEnvioLogueado = null;
  let ultimoErrorLogueado = '';

  const cola = crearCola({
    clave: `cadetes.rastreo.cola.v1.${usuario.id}`,
    alCambiar: mostrarCola,
    ...(usaPlugin ? { enviar: nativo.enviarConHttpNativo } : {}),
  });

  function mostrarCola(e) {
    $('enviadas').textContent = e.enviadas;
    $('pendientes').textContent = e.pendientes + (e.enviando ? ' (enviando…)' : '');
    $('descartadas').textContent = e.descartadas;
    $('ultimo-envio').textContent = e.ultimoEnvio ? `${hora.format(new Date(e.ultimoEnvio))} (${hace(new Date(e.ultimoEnvio))})` : '—';
    $('error-envio').textContent = [e.ultimoError, e.ultimoRechazo].filter(Boolean).join(' · ');
    $('sin-almacenamiento').hidden = e.persistida;
    // Para seguirlo con adb logcat (Capacitor pasa la consola a "Capacitor/Console").
    if (usaPlugin && e.ultimoEnvio && e.ultimoEnvio !== ultimoEnvioLogueado) {
      ultimoEnvioLogueado = e.ultimoEnvio;
      console.info(`cadetes: envío OK (enviadas ${e.enviadas}, pendientes ${e.pendientes}, visible ${document.visibilityState === 'visible'})`);
    }
    if (usaPlugin && e.ultimoError && e.ultimoError !== ultimoErrorLogueado) console.warn(`cadetes: envío falló: ${e.ultimoError}`);
    ultimoErrorLogueado = e.ultimoError;
  }

  function mostrarEstado() {
    $('estado').textContent = estado.rastreando ? 'Rastreando' : 'Detenido';
    $('estado').dataset.rastreando = String(estado.rastreando);
    $('empezar').disabled = estado.rastreando;
    $('detener').disabled = !estado.rastreando;
    $('segundo-plano').textContent = `${estado.segundoPlano} ${estado.segundoPlano === 1 ? 'vez' : 'veces'}`;
    $('reanudaciones').textContent = estado.reanudaciones;
    $('errores-gps').textContent = estado.erroresGps;
    $('registro').textContent = `${estado.registro.cuenta} / ${estado.recibidasJs}`;
    if (estado.ultima) {
      const t = new Date(estado.ultima.capturada_en);
      $('precision').textContent = `${Math.round(estado.ultima.precision_m)} m`;
      $('ultima').textContent = `${hora.format(t)} (${hace(t)})`;
    } else {
      $('precision').textContent = '—';
      $('ultima').textContent = '—';
    }
    const e = cola.estado();
    if (e.ultimoEnvio) $('ultimo-envio').textContent = `${hora.format(new Date(e.ultimoEnvio))} (${hace(new Date(e.ultimoEnvio))})`;
  }

  // agregar pasa una lectura del GPS (de cualquiera de los dos caminos) a la cola.
  function agregar({ lat, lng, precision, velocidad, rumboGrados, timestamp, origen }) {
    // Algunos navegadores repiten la misma lectura: el servidor la descartaría
    // como duplicada (mismo cadete y misma hora) y los contadores no cerrarían.
    if (timestamp === ultimoTimestamp) return;
    ultimoTimestamp = timestamp;
    const p = {
      lat,
      lng,
      precision_m: precision,
      velocidad_ms: numeroOpcional(velocidad),
      rumbo_grados: rumbo(rumboGrados),
      // toISOString siempre incluye milisegundos: sin ellos, dos posiciones
      // del mismo segundo se tomarían como repetidas.
      capturada_en: new Date(timestamp).toISOString(),
      origen,
      // Con el plugin: si la app estaba a la vista cuando la posición llegó a
      // la página. Las que llegan con false prueban el segundo plano.
      visible: document.visibilityState === 'visible',
    };
    cola.agregar(p);
    estado.ultima = { precision_m: p.precision_m, capturada_en: p.capturada_en };
    $('error-gps').textContent = '';
    guardar();
    mostrarEstado();
  }

  // --- Camino del navegador: watchPosition ---

  function alRecibirNavegador(pos) {
    const c = pos.coords;
    agregar({
      lat: c.latitude, lng: c.longitude, precision: c.accuracy, velocidad: c.speed, rumboGrados: c.heading,
      timestamp: pos.timestamp, origen: 'pwa',
    });
  }

  function alFallarNavegador(err) {
    if (err.code === err.PERMISSION_DENIED) {
      $('ayuda-permiso').hidden = false;
      $('error-gps').textContent = 'Se negó el permiso de ubicación.';
      detener();
      return;
    }
    // POSITION_UNAVAILABLE o TIMEOUT: watchPosition sigue intentando solo.
    estado.erroresGps++;
    $('error-gps').textContent = `El GPS no dio la ubicación (${err.code === err.TIMEOUT ? 'tardó demasiado' : 'no disponible'}): ${err.message}`;
    guardar();
    mostrarEstado();
  }

  function empezarNavegador() {
    if (!('geolocation' in navigator)) {
      $('error-gps').textContent = 'Este navegador no da la ubicación.';
      return false;
    }
    if (watchId === null) {
      watchId = navigator.geolocation.watchPosition(alRecibirNavegador, alFallarNavegador, {
        enableHighAccuracy: true,
        maximumAge: 0,
      });
    }
    return true;
  }

  // --- Camino de la app: plugin nativo ---

  function alRecibirNativo(loc) {
    estado.recibidasJs++;
    agregar({
      lat: loc.latitude, lng: loc.longitude, precision: loc.accuracy, velocidad: loc.speed, rumboGrados: loc.bearing,
      timestamp: typeof loc.time === 'number' ? loc.time : Date.now(), origen: 'nativa',
    });
    console.info(`cadetes: posición del plugin (visible ${document.visibilityState === 'visible'}, pendientes ${cola.estado().pendientes})`);
    // Con la app en segundo plano el WebView puede demorar los temporizadores
    // de la cola: cada posición nueva dispara el envío.
    cola.enviarAhora();
  }

  function alFallarNativo(err) {
    console.warn(`cadetes: el plugin dio un error: ${err.code || ''} ${err.message || ''}`);
    if (err.code === 'NOT_AUTHORIZED') {
      $('ayuda-permiso').hidden = false;
      $('error-gps').textContent = /disabled/i.test(err.message || '')
        ? 'La ubicación del teléfono está apagada: activala y tocá "Empezar".'
        : 'Falta el permiso de ubicación.';
      estado.rastreando = false;
      guardar();
      mostrarEstado();
      return;
    }
    estado.erroresGps++;
    $('error-gps').textContent = `El plugin de ubicación dio un error: ${err.message || err.code || 'sin detalle'}`;
    guardar();
    mostrarEstado();
  }

  async function mostrarPermisosNativos() {
    try {
      const p = await nativo.leerPermisos();
      $('permisos').textContent = describirPermisos(p);
      return p;
    } catch (err) {
      $('permisos').textContent = `no se pudieron leer (${err.message})`;
      return null;
    }
  }

  // esperarDecisionSegundoPlano muestra la pantalla que explica "Permitir todo
  // el tiempo" y espera a que el cadete toque "Ir a Ajustes" o "Ahora no".
  function esperarDecisionSegundoPlano() {
    $('permiso-segundo-plano').hidden = false;
    $('permiso-segundo-plano').scrollIntoView({ block: 'start' });
    return new Promise((resolve) => {
      const elegir = (decision) => () => {
        $('permiso-segundo-plano').hidden = true;
        resolve(decision);
      };
      $('ir-a-ajustes').onclick = elegir('ajustes');
      $('ahora-no').onclick = elegir('ahora-no');
    });
  }

  // prepararPermisosNativos pide los permisos en el orden que exige Android:
  // 1) ubicación "mientras la app está en uso" (diálogo), 2) "permitir todo el
  // tiempo" (Ajustes, después de explicar por qué) y 3) notificaciones, para
  // ver la notificación fija. Devuelve false si falta la ubicación.
  async function prepararPermisosNativos() {
    let p = await nativo.leerPermisos();
    if (p.location !== 'granted') {
      p = await nativo.pedirPermisos(['location']);
      if (p.location !== 'granted') {
        $('ayuda-permiso').hidden = false;
        $('error-gps').textContent = 'Falta el permiso de ubicación (precisa, al menos "mientras la app está en uso").';
        await mostrarPermisosNativos();
        return false;
      }
    }
    if (p.backgroundLocation !== 'granted' && (await esperarDecisionSegundoPlano()) === 'ajustes') {
      p = await nativo.pedirPermisos(['backgroundLocation']);
    }
    if (p.notification !== 'granted') {
      p = await nativo.pedirPermisos(['notification']);
    }
    $('permisos').textContent = describirPermisos(p);
    return true;
  }

  // empezarNativo arranca el plugin. reanudar es true cuando la página se
  // recargó mientras rastreaba: el servicio sigue andando, pero manda las
  // posiciones a la página vieja, así que se detiene y se vuelve a empezar.
  async function empezarNativo({ reanudar }) {
    if (reanudar) {
      const p = await mostrarPermisosNativos();
      if (!p || p.location !== 'granted') {
        $('ayuda-permiso').hidden = false;
        $('error-gps').textContent = 'Falta el permiso de ubicación.';
        return false;
      }
      await nativo.detener().catch(() => {});
    } else {
      if (!(await prepararPermisosNativos())) return false;
      await nativo.detener().catch(() => {}); // por si quedó andando de antes
      await nativo.borrarRegistro().catch((err) => console.warn('cadetes: no se pudo vaciar el registro nativo', err));
      estado.recibidasJs = 0;
      estado.registro = { cuenta: 0, ultimoId: 0 };
    }
    nativo.empezar(alRecibirNativo, alFallarNativo);
    return true;
  }

  let leyendoRegistro = false;
  async function actualizarRegistro() {
    if (!usaPlugin || leyendoRegistro) return;
    leyendoRegistro = true;
    try {
      const { cuenta, ultimoId } = await nativo.contarRegistro(estado.registro.ultimoId);
      estado.registro = { cuenta: estado.registro.cuenta + cuenta, ultimoId };
      guardar();
      mostrarEstado();
    } catch (err) {
      console.warn('cadetes: no se pudo leer el registro nativo', err);
    } finally {
      leyendoRegistro = false;
    }
  }

  // --- Empezar y detener ---

  let empezando = false;
  async function empezar({ reanudar = false } = {}) {
    if (empezando) return;
    empezando = true;
    $('empezar').disabled = true;
    $('ayuda-permiso').hidden = true;
    $('error-gps').textContent = '';
    try {
      const ok = usaPlugin ? await empezarNativo({ reanudar }) : empezarNavegador();
      estado.rastreando = ok;
    } catch (err) {
      console.error('cadetes: no se pudo empezar el rastreo', err);
      $('error-gps').textContent = `No se pudo empezar el rastreo: ${err.message || err}`;
      estado.rastreando = false;
    } finally {
      empezando = false;
    }
    guardar();
    mostrarEstado();
    pedirWakeLock();
  }

  function detener() {
    if (watchId !== null) navigator.geolocation.clearWatch(watchId);
    watchId = null;
    if (usaPlugin) {
      nativo.detener()
        .catch((err) => console.warn('cadetes: no se pudo detener el plugin', err))
        .then(actualizarRegistro);
    }
    estado.rastreando = false;
    guardar();
    mostrarEstado();
    soltarWakeLock();
    cola.enviarAhora();
  }

  // --- Mantener pantalla encendida (Screen Wake Lock) ---

  const soportaWakeLock = 'wakeLock' in navigator;
  $('wake-lock').hidden = !soportaWakeLock;

  async function pedirWakeLock() {
    if (!soportaWakeLock || !$('pantalla-encendida').checked || !estado.rastreando) return;
    if (wakeLock || document.visibilityState !== 'visible') return;
    try {
      wakeLock = await navigator.wakeLock.request('screen');
      $('estado-wake-lock').textContent = '(activo)';
      // El sistema lo suelta solo al ocultarse la página; al volver se pide
      // de nuevo (ver visibilitychange).
      wakeLock.addEventListener('release', () => {
        wakeLock = null;
        $('estado-wake-lock').textContent = $('pantalla-encendida').checked ? '(en pausa)' : '';
      });
    } catch (err) {
      $('estado-wake-lock').textContent = `(no se pudo: ${err.message})`;
    }
  }

  function soltarWakeLock() {
    if (wakeLock) wakeLock.release().catch(() => {});
    wakeLock = null;
  }

  $('pantalla-encendida').addEventListener('change', () => {
    if ($('pantalla-encendida').checked) {
      pedirWakeLock();
    } else {
      soltarWakeLock();
      $('estado-wake-lock').textContent = '';
    }
  });

  // --- Eventos ---

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && estado.rastreando) {
      estado.segundoPlano++;
      guardar();
    }
    if (document.visibilityState === 'visible') {
      pedirWakeLock();
      if (usaPlugin) {
        // Al volver (por ejemplo, de Ajustes) se actualizan los permisos y el
        // registro nativo, y se manda lo que haya quedado en la cola.
        mostrarPermisosNativos();
        actualizarRegistro();
        cola.enviarAhora();
      }
    }
    mostrarEstado();
  });

  $('empezar').addEventListener('click', () => {
    // Cada prueba empieza con los contadores en cero. La cola no se toca: si
    // quedaron pendientes de antes, se siguen enviando.
    Object.assign(estado, { segundoPlano: 0, reanudaciones: 0, erroresGps: 0, ultima: null });
    cola.reiniciarContadores();
    empezar();
  });
  $('detener').addEventListener('click', detener);
  $('abrir-ajustes').addEventListener('click', () => {
    nativo.abrirAjustesDeLaApp().catch((err) => console.warn('cadetes: no se pudieron abrir los ajustes', err));
  });

  $('inseguro').hidden = window.isSecureContext;

  if (usaPlugin) {
    await mostrarPermisosNativos();
  } else {
    // Si el permiso ya estaba negado, se muestra la ayuda antes de tocar nada.
    try {
      const permiso = await navigator.permissions.query({ name: 'geolocation' });
      if (permiso.state === 'denied') $('ayuda-permiso').hidden = false;
    } catch {
      // navigator.permissions no existe o no conoce "geolocation"
    }
  }

  cola.iniciar();
  cola.enviarAhora(); // lo que quedó pendiente de antes de recargar
  if (estado.rastreando) {
    estado.reanudaciones++;
    empezar({ reanudar: true });
  }
  mostrarEstado();
  setInterval(mostrarEstado, 1000); // el "hace X s" de la última posición
  // El registro nativo se lee cada 15 s con la app a la vista (y al volver a
  // ella, ver visibilitychange).
  if (usaPlugin) {
    actualizarRegistro();
    setInterval(() => {
      if (document.visibilityState === 'visible') actualizarRegistro();
    }, 15_000);
  }
}

main();
